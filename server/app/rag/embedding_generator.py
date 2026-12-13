import math
import hashlib
import re
from typing import List
import logging
from app.config.settings import settings

logger = logging.getLogger("campusai.embeddings")

VECTOR_DIMENSION = 768

STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "he",
    "in", "is", "it", "its", "of", "on", "or", "that", "the", "to", "was", "were",
    "will", "with", "what", "when", "where", "which", "who", "whom", "whose", "why",
    "how", "all", "any", "both", "each", "few", "more", "most", "other", "some",
    "such", "no", "nor", "not", "only", "own", "same", "so", "than", "too", "very",
    "can", "will", "just", "should", "now", "do", "does", "did", "have", "had", "having"
}

def _deterministic_local_embedding(text: str, dim: int = VECTOR_DIMENSION) -> List[float]:
    """
    Generate a robust normalized semantic embedding vector using content terms,
    stop-word suppression, and character n-grams.
    """
    vec = [0.0] * dim
    words = re.findall(r'\b[a-zA-Z0-9_-]{2,}\b', text.lower())
    if not words:
        return vec

    content_words = [w for w in words if w not in STOP_WORDS]
    # If all were stop words, fall back to all words
    target_words = content_words if content_words else words

    for idx, word in enumerate(target_words):
        # Position weight
        pos_weight = 1.0 + (1.0 / (idx + 1))
        # Hash into vector dimensions
        h = int(hashlib.md5(word.encode('utf-8')).hexdigest(), 16)
        slot1 = h % dim
        slot2 = (h >> 16) % dim
        slot3 = (h >> 32) % dim

        vec[slot1] += pos_weight * 2.0
        vec[slot2] += pos_weight * 1.5
        vec[slot3] += pos_weight * 1.0

        # Sub-word character trigrams for semantic/stemming overlap
        if len(word) >= 4:
            for i in range(len(word) - 2):
                tri = word[i:i+3]
                tri_h = int(hashlib.sha256(tri.encode('utf-8')).hexdigest()[:8], 16)
                vec[tri_h % dim] += 0.5 * pos_weight

    # Normalize vector to unit length (L2 norm)
    norm = math.sqrt(sum(x * x for x in vec))
    if norm > 0:
        vec = [round(x / norm, 6) for x in vec]
    return vec

def generate_embedding(text: str) -> List[float]:
    """Generate embedding for a single string using Gemini API or local fallback."""
    cleaned = text.strip()
    if not cleaned:
        return [0.0] * VECTOR_DIMENSION

    if settings.GEMINI_API_KEY:
        try:
            import google.generativeai as genai
            genai.configure(api_key=settings.GEMINI_API_KEY)
            result = genai.embed_content(
                model=settings.GEMINI_EMBEDDING_MODEL,
                content=cleaned,
                task_type="retrieval_document"
            )
            if "embedding" in result:
                return result["embedding"]
        except Exception as e:
            logger.warning(f"Gemini embedding API call failed: {e}. Falling back to local semantic embedding.")

    return _deterministic_local_embedding(cleaned)

def generate_query_embedding(query: str) -> List[float]:
    """Generate embedding specifically for search query."""
    cleaned = query.strip()
    if not cleaned:
        return [0.0] * VECTOR_DIMENSION

    if settings.GEMINI_API_KEY:
        try:
            import google.generativeai as genai
            genai.configure(api_key=settings.GEMINI_API_KEY)
            result = genai.embed_content(
                model=settings.GEMINI_EMBEDDING_MODEL,
                content=cleaned,
                task_type="retrieval_query"
            )
            if "embedding" in result:
                return result["embedding"]
        except Exception as e:
            logger.warning(f"Gemini query embedding API call failed: {e}. Falling back to local embedding.")

    return _deterministic_local_embedding(cleaned)

def generate_embeddings_batch(texts: List[str]) -> List[List[float]]:
    """Batch generate embeddings for document chunks."""
    return [generate_embedding(t) for t in texts]
