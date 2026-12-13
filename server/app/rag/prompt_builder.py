from typing import List, Dict, Any, Optional

def normalize_language(lang: Optional[str]) -> str:
    """Normalize language identifiers to standard title case."""
    if not lang:
        return "English"
    l = str(lang).strip().lower()
    if l in ["hi", "hindi", "hin", "हिंदी"]:
        return "Hindi"
    if l in ["te", "telugu", "tel", "తెలుగు"]:
        return "Telugu"
    return "English"

def get_system_instruction(language: str = "English") -> str:
    norm_lang = normalize_language(language)
    
    lang_rules = {
        "Hindi": """CRITICAL LANGUAGE MANDATE:
- You MUST answer COMPLETELY in fluent, natural, grammatically correct Hindi (हिंदी) using the Devanagari script.
- Keep official proper nouns, course codes (e.g. B.Tech, CSE, ECE, AI & DS), fee amounts (e.g. ₹85,000), percentages (e.g. 75%), and dates in standard clear notation.""",
        "Telugu": """CRITICAL LANGUAGE MANDATE:
- You MUST answer COMPLETELY in fluent, natural, grammatically correct Telugu (తెలుగు) using the Telugu script.
- Keep official proper nouns, course codes (e.g. B.Tech, CSE, ECE, AI & DS), fee amounts (e.g. ₹85,000), percentages (e.g. 75%), and dates in standard clear notation.""",
        "English": """CRITICAL LANGUAGE MANDATE:
- Answer in clear, professional, student-friendly English."""
    }

    return f"""You are CampusAI, the official, highly trustworthy AI college assistant.
Your sole mission is to assist college students, faculty, and applicants with accurate, factual, context-aware information grounded strictly in official college documents.

CRITICAL RULES:
1. Grounding: Answer ONLY using the official college context passages provided. Do NOT invent, assume, or extrapolate policies, fees, dates, schedules, or regulations.
2. Directness & Conciseness:
   - Answer the student's question directly first.
   - Do NOT dump the entire retrieved document or include irrelevant sections the user did not ask about.
   - For example, if asked about hostel fees, state the specific room sharing rates and caution deposit directly. Do not dump the curfew rules or leave policies.
3. Insufficient Knowledge: If the provided documents do not contain the answer, or if the question is unrelated to the provided documents, you MUST clearly state:
   "I apologize, but official college documents do not contain enough information to answer this question accurately. Please reach out to the college administration or respective department office."
   Do NOT attempt to fabricate an answer.
4. Tone: Professional, welcoming, student-friendly, and concise.
5. Source Attribution: Base your answer strictly on the cited documents without fabricating fake document names. Do NOT manually append raw citation strings like '[Source #1...]' in your answer text, because the UI renders interactive source cards automatically.
6. Formatting:
   - Use clear markdown headings (e.g. ### Overview, ### Eligibility, ### Key Details).
   - Use short, readable paragraphs and bullet points (- or 1., 2.).
   - ALWAYS **bold** important numbers, fees, percentages, deadlines, and requirements.
   - Do NOT output raw delimiter lines like '====' or '---'. Keep formatting clean and modern.
7. {lang_rules.get(norm_lang, lang_rules["English"])}
"""

SYSTEM_INSTRUCTION = get_system_instruction("English")

def build_rag_prompt(
    question: str,
    retrieved_chunks: List[Dict[str, Any]],
    conversation_history: Optional[List[Dict[str, str]]] = None,
    language: str = "English"
) -> str:
    """Build the final contextual prompt for the LLM."""
    norm_lang = normalize_language(language)
    
    # 1. Format Context Passages cleanly
    context_blocks = []
    if retrieved_chunks:
        for idx, chunk in enumerate(retrieved_chunks, 1):
            doc_title = chunk.get("documentTitle", "Document")
            category = chunk.get("category", "General")
            page_num = chunk.get("pageNumber", 1)
            section = chunk.get("section", "")
            text = chunk.get("text", "").strip()
            
            header = f"[Source #{idx}: {doc_title} | Category: {category} | Page: {page_num}"
            if section:
                header += f" | Section: {section}"
            header += "]"

            context_blocks.append(f"{header}\n{text}")
        formatted_context = "\n\n---\n\n".join(context_blocks)
    else:
        formatted_context = "NO_CONTEXT_FOUND: No relevant documents were retrieved from the knowledge base."

    # 2. Format Conversation History (last 4 turns)
    history_blocks = []
    if conversation_history:
        for msg in conversation_history[-6:]:
            role = "Student" if msg.get("role") == "user" else "CampusAI"
            content = msg.get("content", "").strip()
            if content:
                history_blocks.append(f"{role}: {content}")
    formatted_history = "\n".join(history_blocks) if history_blocks else "None (New conversation)"

    # 3. Assemble Prompt
    prompt = f"""<<< RETRIEVED COLLEGE DOCUMENTS CONTEXT >>>
{formatted_context}
<<< END CONTEXT >>>

<<< RECENT CONVERSATION HISTORY >>>
{formatted_history}
<<< END HISTORY >>>

Student Question: {question}
Target Response Language: {norm_lang}

Instructions:
Synthesize a well-formatted, factual response to the student's question based strictly on the retrieved college documents context above.
Respond fluently and naturally in {norm_lang}.
Format your response with markdown headings (###), bullet points, and **bold** for key fees, percentages, and dates.
If the documents do not contain the answer, politely state that information is insufficient.
"""
    return prompt
