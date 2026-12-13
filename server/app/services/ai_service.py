import json
import logging
import re
from typing import Optional, List, Dict, Any
import httpx
from app.config.settings import settings
from app.rag.prompt_builder import get_system_instruction, normalize_language

logger = logging.getLogger("campusai.ai_service")

class AIService:
    """Unified AI Provider interface for CampusAI with Gemini, OpenRouter, and local grounded synthesis."""

    def __init__(self):
        self.gemini_configured = False
        self._init_gemini()

    def _init_gemini(self):
        if settings.GEMINI_API_KEY:
            try:
                import google.generativeai as genai
                genai.configure(api_key=settings.GEMINI_API_KEY)
                self.gemini_configured = True
                logger.info("Google Gemini AI provider initialized.")
            except Exception as e:
                logger.warning(f"Failed to initialize Gemini SDK: {e}")
        else:
            self.gemini_configured = False

    async def _call_gemini(self, prompt: str, system_instruction: str) -> Optional[str]:
        if not self.gemini_configured:
            # Try lazy re-init if key became available in settings
            self._init_gemini()
            if not self.gemini_configured:
                return None
        try:
            import google.generativeai as genai
            model = genai.GenerativeModel(
                model_name=settings.GEMINI_MODEL,
                system_instruction=system_instruction
            )
            response = await model.generate_content_async(prompt)
            if response and response.text:
                return self._clean_output(response.text)
        except Exception as e:
            logger.warning(f"Gemini generation error: {e}")
        return None

    def _clean_output(self, text: str) -> str:
        """Strip raw delimiters and redundant manual source footers from generated text."""
        cleaned = text.strip()
        # Remove raw delimiter lines like '====' or '---'
        cleaned = re.sub(r'^[=\-~]{3,}', '', cleaned, flags=re.MULTILINE).strip()
        # Remove raw source brackets at end of text e.g. [Source #1: ...] or (Source #1)
        cleaned = re.sub(r'\[Source #\d+:[^\]]+\]', '', cleaned).strip()
        cleaned = re.sub(r'\(Source #\d+:[^\)]+\)', '', cleaned).strip()
        cleaned = re.sub(r'\n{3,}', '\n\n', cleaned)
        return cleaned

    async def _call_openrouter(self, prompt: str, system_instruction: str) -> Optional[str]:
        if not settings.OPENROUTER_API_KEY:
            return None
        try:
            headers = {
                "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
                "Content-Type": "application/json",
                "HTTP-Referer": settings.FRONTEND_URL,
                "X-Title": "CampusAI College Chatbot"
            }
            payload = {
                "model": "google/gemini-flash-1.5",
                "messages": [
                    {"role": "system", "content": system_instruction},
                    {"role": "user", "content": prompt}
                ],
                "temperature": 0.2
            }
            async with httpx.AsyncClient(timeout=30.0) as client:
                resp = await client.post("https://openrouter.ai/api/v1/chat/completions", headers=headers, json=payload)
                if resp.status_code == 200:
                    data = resp.json()
                    content = data["choices"][0]["message"]["content"].strip()
                    return self._clean_output(content)
                else:
                    logger.warning(f"OpenRouter returned status {resp.status_code}: {resp.text}")
        except Exception as e:
            logger.error(f"OpenRouter generation failed: {e}")
        return None

    def _local_grounded_synthesis(self, prompt: str, language: str) -> str:
        """
        Local grounded synthesis engine.
        Parses retrieved context, cleans raw delimiter headers, bolds key figures, and formats output cleanly in requested language.
        """
        norm_lang = normalize_language(language)

        # Extract context block
        context_part = ""
        if "<<< RETRIEVED COLLEGE DOCUMENTS CONTEXT >>>" in prompt:
            context_part = prompt.split("<<< RETRIEVED COLLEGE DOCUMENTS CONTEXT >>>")[1].split("<<< END CONTEXT >>>")[0]
        elif "=== RETRIEVED COLLEGE DOCUMENTS CONTEXT ===" in prompt:
            context_part = prompt.split("=== RETRIEVED COLLEGE DOCUMENTS CONTEXT ===")[1].split("=== END CONTEXT ===")[0]

        clean_ctx = context_part.strip()
        if not clean_ctx or "NO_CONTEXT_FOUND" in clean_ctx:
            if norm_lang == "Telugu":
                return "క్షమించండి, అధికారిక కళాశాల రికార్డులలో ఈ ప్రశ్నకు తగినంత సమాచారం లేదు. దయచేసి సంబంధిత కళాశాల విభాగం లేదా అడ్మినిస్ట్రేటివ్ కార్యాలయాన్ని సంప్రదించండి."
            elif norm_lang == "Hindi":
                return "क्षमा करें, आधिकारिक कॉलेज रिकॉर्ड में इस प्रश्न के लिए पर्याप्त जानकारी उपलब्ध नहीं है। कृपया संबंधित कॉलेज विभाग या प्रशासनिक कार्यालय से संपर्क करें।"
            else:
                return "I apologize, but official college documents do not contain enough information to answer this question accurately. Please reach out to the college administration or respective department office."

        # Extract raw text lines without source headers
        lines = clean_ctx.split("\n")
        cleaned_lines = []
        for line in lines:
            trimmed = line.strip()
            # Strip source attribution brackets and dividers
            if trimmed.startswith("[Source #") or trimmed.startswith("---") or trimmed.startswith("==="):
                continue
            if trimmed:
                cleaned_lines.append(trimmed)

        full_clean_text = "\n".join(cleaned_lines)

        # Bold important numerical values, fees, percentages, timings
        # Currency
        full_clean_text = re.sub(r'(₹\s?[\d,]+(\s?per\s?(?:year|annum|semester))?)', r'**\1**', full_clean_text)
        # Percentages
        full_clean_text = re.sub(r'(\b\d{1,3}%\b)', r'**\1**', full_clean_text)
        # CGPA
        full_clean_text = re.sub(r'(CGPA\s+(?:of\s+)?[\d.]+)', r'**\1**', full_clean_text, flags=re.IGNORECASE)
        # Timings
        full_clean_text = re.sub(r'(\b\d{1,2}:\d{2}\s*(?:AM|PM|am|pm)\b)', r'**\1**', full_clean_text)

        # Split into bullet/paragraph blocks
        raw_paragraphs = [p.strip() for p in full_clean_text.split('\n\n') if p.strip()]
        # Take the top 3-4 most informative blocks
        selected_paragraphs = raw_paragraphs[:4]

        formatted_bullets = []
        for p in selected_paragraphs:
            # If paragraph has lines, format as bullets
            sub_lines = [l.strip() for l in p.split('\n') if l.strip()]
            for sl in sub_lines:
                if sl.startswith(("-", "*", "•")):
                    formatted_bullets.append(f"- {sl.lstrip('-*• ')}")
                elif ":" in sl and len(sl.split(":")[0]) < 35:
                    k, v = sl.split(":", 1)
                    formatted_bullets.append(f"- **{k.strip()}**: {v.strip()}")
                else:
                    formatted_bullets.append(f"- {sl}")

        # Limit to top 6 concise bullets
        final_bullets = "\n".join(formatted_bullets[:7])

        if norm_lang == "Telugu":
            return f"""### అధికారిక కళాశాల వివరాలు (Official Information)

అధికారిక కళాశాల నిబంధనలు మరియు పత్రాల ప్రకారం ముఖ్యాంశాలు క్రింది విధంగా ఉన్నాయి:

{final_bullets}

*గమనిక: అదనపు సమాచారం లేదా దరఖాస్తు ఫారాల కోసం దయచేసి కళాశాల అడ్మినిస్ట్రేటివ్ డెస్క్‌ను సంప్రదించండి.*"""

        elif norm_lang == "Hindi":
            return f"""### आधिकारिक कॉलेज विवरण (Official Information)

आधिकारिक कॉलेज दस्तावेजों और नियमों के अनुसार मुख्य विवरण निम्नलिखित हैं:

{final_bullets}

*नोट: अधिक जानकारी या आवेदन फॉर्म के लिए कृपया कॉलेज प्रशासनिक कार्यालय से संपर्क करें।*"""

        else:
            return f"""### Official College Information

Based on verified college records and regulations, here are the key details:

{final_bullets}

*For further clarification or official forms, please contact the respective college department desk.*"""

    async def generate_response(
        self,
        prompt: str,
        system_instruction: str,
        language: str = "English"
    ) -> str:
        """Generate a grounded response via Gemini -> OpenRouter -> Local Grounded Synthesizer."""
        norm_lang = normalize_language(language)
        dynamic_sys_instruction = get_system_instruction(norm_lang)

        # 1. Primary: Gemini (with language-specific system instruction)
        ans = await self._call_gemini(prompt, dynamic_sys_instruction)
        if ans:
            return ans

        # 2. Fallback: OpenRouter
        ans = await self._call_openrouter(prompt, dynamic_sys_instruction)
        if ans:
            return ans

        # 3. Local Grounded Synthesizer
        return self._local_grounded_synthesis(prompt, norm_lang)

ai_service = AIService()
