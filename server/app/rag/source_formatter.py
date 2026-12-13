from typing import List, Dict, Any

def format_sources(retrieved_chunks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Format and deduplicate retrieved chunks into clean source citations for the client."""
    sources = []
    seen = set()

    for chunk in retrieved_chunks:
        doc_id = str(chunk.get("documentId", ""))
        page_num = chunk.get("pageNumber", 1)
        key = f"{doc_id}_{page_num}"
        if key in seen:
            continue
        seen.add(key)

        snippet = chunk.get("text", "")
        # First 150 chars as preview snippet
        preview = snippet.replace('\n', ' ')[:160] + "..." if len(snippet) > 160 else snippet

        sources.append({
            "documentId": doc_id,
            "documentTitle": chunk.get("documentTitle", "Official Document"),
            "category": chunk.get("category", "General"),
            "pageNumber": page_num,
            "section": chunk.get("section", ""),
            "chunkIndex": chunk.get("chunkIndex", 0),
            "textSnippet": preview,
            "similarityScore": round(min(1.0, float(chunk.get("score", 0.0))), 4)
        })

    return sources
