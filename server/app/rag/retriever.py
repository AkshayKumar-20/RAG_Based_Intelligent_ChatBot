from typing import List, Dict, Any, Optional
import re
import logging
from app.rag.embedding_generator import generate_query_embedding, STOP_WORDS
from app.services.vector_service import vector_service
from app.config.settings import settings

logger = logging.getLogger("campusai.retriever")

def _get_query_content_words(query: str) -> List[str]:
    words = re.findall(r'\b[a-zA-Z0-9_-]{2,}\b', query.lower())
    return [w for w in words if w not in STOP_WORDS]

def _has_keyword_overlap(query: str, chunk_text: str) -> bool:
    """Check if query content words share genuine lexical overlap with the chunk text."""
    content_words = _get_query_content_words(query)
    if not content_words:
        return True # If only stop words, let vector search decide

    text_lower = chunk_text.lower()
    for w in content_words:
        # Check whole word match
        if re.search(rf'\b{re.escape(w)}\b', text_lower):
            return True
        # Check common plural/singular root (e.g. fees -> fee, rules -> rule)
        if len(w) >= 5 and w.endswith('s') and re.search(rf'\b{re.escape(w[:-1])}\b', text_lower):
            return True
        if len(w) >= 6 and w.endswith('ies') and re.search(rf'\b{re.escape(w[:-3])}y\b', text_lower):
            return True
    return False

def _keyword_overlap_ratio(query: str, chunk_text: str) -> float:
    """Calculate overlap ratio of query content words found in chunk text."""
    content_words = _get_query_content_words(query)
    if not content_words:
        return 0.0

    text_lower = chunk_text.lower()
    matched = 0
    for w in content_words:
        if w in text_lower or (len(w) >= 4 and w[:4] in text_lower):
            matched += 1
    return matched / len(content_words)

class RAGRetriever:
    """Retrieves relevant college document chunks using semantic similarity search with hybrid keyword ranking."""

    async def retrieve(
        self,
        query: str,
        top_k: Optional[int] = None,
        similarity_threshold: Optional[float] = None,
        category: Optional[str] = None,
        document_id: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        k = top_k or settings.TOP_K
        threshold = similarity_threshold if similarity_threshold is not None else settings.SIMILARITY_THRESHOLD

        query_vec = generate_query_embedding(query)

        filter_dict = {}
        if category:
            filter_dict["category"] = category
        if document_id:
            filter_dict["documentId"] = document_id

        # Query vector store (fetch broad candidate pool for hybrid reranking)
        candidate_pool_size = max(k * 8, 30)
        matches = await vector_service.query(
            query_vector=query_vec,
            top_k=candidate_pool_size,
            filter_dict=filter_dict if filter_dict else None
        )

        candidates = []
        seen_texts = set()

        for m in matches:
            score = m.get("score", 0.0)
            metadata = m.get("metadata", {})
            text = metadata.get("text", "")

            # Verify that the chunk actually shares relevant content words with the query
            if not _has_keyword_overlap(query, text):
                continue

            if score < threshold:
                continue

            # Deduplicate by chunk id or full text hash
            chunk_id = m.get("id")
            text_hash = hash(text.strip())
            if chunk_id in seen_texts or text_hash in seen_texts:
                continue
            if chunk_id:
                seen_texts.add(chunk_id)
            seen_texts.add(text_hash)

            # Hybrid score boosts chunks that contain exact query keywords (capped at 1.0)
            kw_ratio = _keyword_overlap_ratio(query, text)
            hybrid_score = round(min(1.0, score + 0.35 * kw_ratio), 4)

            candidates.append({
                "id": m.get("id"),
                "score": hybrid_score,
                "rawScore": score,
                "documentId": metadata.get("documentId"),
                "documentTitle": metadata.get("documentTitle", "Official College Document"),
                "category": metadata.get("category", "General"),
                "pageNumber": metadata.get("pageNumber", 1),
                "section": metadata.get("section", ""),
                "chunkIndex": metadata.get("chunkIndex", 0),
                "text": text
            })

        # Rank candidates by hybrid score descending
        candidates.sort(key=lambda x: x["score"], reverse=True)
        retrieved = candidates[:k]

        logger.info(f"Query: '{query}' -> Retrieved {len(retrieved)} chunks (threshold={threshold})")
        return retrieved

retriever = RAGRetriever()
