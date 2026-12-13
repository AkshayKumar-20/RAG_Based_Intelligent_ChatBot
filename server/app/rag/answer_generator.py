from typing import List, Dict, Any, Optional
import logging
from app.rag.retriever import retriever
from app.rag.prompt_builder import build_rag_prompt, SYSTEM_INSTRUCTION, normalize_language
from app.rag.source_formatter import format_sources
from app.services.ai_service import ai_service
from app.config.settings import settings

logger = logging.getLogger("campusai.answer_generator")

INSUFFICIENT_KNOWLEDGE_MESSAGES = {
    "English": "I apologize, but official college documents in our knowledge base do not contain enough information to answer this question accurately. Please contact the respective college department or administrative helpdesk.",
    "Hindi": "क्षमा करें, हमारे ज्ञानकोष में उपलब्ध आधिकारिक कॉलेज दस्तावेजों में इस प्रश्न का सटीक उत्तर देने के लिए पर्याप्त जानकारी नहीं है। कृपया संबंधित कॉलेज विभाग या प्रशासनिक कार्यालय से संपर्क करें।",
    "Telugu": "క్షమించండి, మా నాలెడ్జ్ బేస్‌లోని అధికారిక కళాశాల పత్రాలలో ఈ ప్రశ్నకు ఖచ్చితమైన సమాధానం ఇవ్వడానికి తగినంత సమాచారం లేదు. దయచేసి సంబంధిత కళాశాల విభాగాన్ని లేదా అడ్మినిస్ట్రేషన్‌ను సంప్రదించండి."
}

class AnswerGenerator:
    """Orchestrates RAG retrieval, threshold gating, grounded LLM generation, and source formatting."""

    async def generate(
        self,
        question: str,
        conversation_history: Optional[List[Dict[str, str]]] = None,
        language: str = "English",
        document_id: Optional[str] = None,
        category: Optional[str] = None
    ) -> Dict[str, Any]:
        norm_lang = normalize_language(language)

        # 1. Retrieve relevant chunks
        chunks = await retriever.retrieve(
            query=question,
            document_id=document_id,
            category=category
        )

        # Check retrieval confidence
        if not chunks:
            logger.info(f"Zero relevant chunks found for question '{question}'. Gating answer with insufficient knowledge.")
            fallback_msg = INSUFFICIENT_KNOWLEDGE_MESSAGES.get(norm_lang, INSUFFICIENT_KNOWLEDGE_MESSAGES["English"])
            return {
                "answer": fallback_msg,
                "sources": [],
                "was_answered": False,
                "confidence": 0.0,
                "retrievalMetadata": {
                    "chunksRetrieved": 0,
                    "topScore": 0.0,
                    "status": "INSUFFICIENT_KNOWLEDGE"
                }
            }

        top_score = min(1.0, max(c.get("score", 0.0) for c in chunks))
        sources = format_sources(chunks)

        # 2. Build contextual prompt
        prompt = build_rag_prompt(
            question=question,
            retrieved_chunks=chunks,
            conversation_history=conversation_history,
            language=norm_lang
        )

        # 3. Call AI Service
        answer_text = await ai_service.generate_response(
            prompt=prompt,
            system_instruction=SYSTEM_INSTRUCTION,
            language=norm_lang
        )

        # Check if the answer indicates insufficient knowledge
        was_answered = True
        lower_ans = answer_text.lower()
        if "do not contain enough information" in lower_ans or "not enough information" in lower_ans or "sufficient information" in lower_ans or "पर्याप्त जानकारी नहीं" in answer_text or "తగినంత సమాచారం లేదు" in answer_text:
            was_answered = False

        return {
            "answer": answer_text,
            "sources": sources,
            "was_answered": was_answered,
            "confidence": round(top_score, 4),
            "retrievalMetadata": {
                "chunksRetrieved": len(chunks),
                "topScore": round(top_score, 4),
                "status": "ANSWERED" if was_answered else "INSUFFICIENT_KNOWLEDGE"
            }
        }

answer_generator = AnswerGenerator()
