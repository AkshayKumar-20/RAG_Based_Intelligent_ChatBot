from typing import List, Dict, Any
import re
from app.config.settings import settings

def recursive_split_text(text: str, max_chunk_chars: int = 1500, overlap_chars: int = 200) -> List[str]:
    """
    Recursively split text using semantic boundaries (paragraphs, lines, sentences, words).
    """
    if len(text) <= max_chunk_chars:
        return [text.strip()] if text.strip() else []

    separators = ["\n\n", "\n", ". ", "? ", "! ", "; ", ", ", " "]
    
    def _split_with_separators(txt: str, sep_idx: int) -> List[str]:
        if len(txt) <= max_chunk_chars:
            return [txt]
        if sep_idx >= len(separators):
            # Hard character slice if no separator remains
            return [txt[i:i+max_chunk_chars] for i in range(0, len(txt), max_chunk_chars - overlap_chars)]

        sep = separators[sep_idx]
        parts = txt.split(sep)
        chunks = []
        current_chunk = []
        current_len = 0

        for part in parts:
            part_str = part + (sep if not part.endswith(sep) else "")
            part_len = len(part_str)

            if part_len > max_chunk_chars:
                # Part itself is bigger than chunk, recurse on it with next separator
                sub_parts = _split_with_separators(part, sep_idx + 1)
                for sp in sub_parts:
                    if current_chunk:
                        chunks.append("".join(current_chunk).strip())
                        current_chunk = []
                        current_len = 0
                    chunks.append(sp.strip())
            elif current_len + part_len <= max_chunk_chars:
                current_chunk.append(part_str)
                current_len += part_len
            else:
                if current_chunk:
                    chunks.append("".join(current_chunk).strip())
                # Handle overlap from previous chunk
                overlap_text = "".join(current_chunk)[-overlap_chars:] if current_chunk else ""
                current_chunk = [overlap_text + part_str] if overlap_text else [part_str]
                current_len = len(current_chunk[0])

        if current_chunk:
            final_text = "".join(current_chunk).strip()
            if final_text and (not chunks or chunks[-1] != final_text):
                chunks.append(final_text)

        return chunks

    raw_chunks = _split_with_separators(text, 0)
    return [c.strip() for c in raw_chunks if c.strip()]

def chunk_document_pages(
    pages: List[Dict[str, Any]],
    document_id: str,
    document_title: str,
    category: str = "General",
    chunk_size: int = None,
    chunk_overlap: int = None
) -> List[Dict[str, Any]]:
    """Chunk extracted pages into indexed chunk objects with rich metadata."""
    max_chars = (chunk_size or settings.CHUNK_SIZE) * 3
    overlap_chars = (chunk_overlap or settings.CHUNK_OVERLAP) * 2

    chunks = []
    chunk_index = 0

    for p in pages:
        page_num = p.get("page_number", 1)
        page_text = p.get("text", "")
        if not page_text:
            continue

        split_pieces = recursive_split_text(page_text, max_chunk_chars=max_chars, overlap_chars=overlap_chars)
        for piece in split_pieces:
            if len(piece.strip()) < 20: # Skip trivial micro fragments
                continue

            # Extract first line as a potential section title
            first_line = piece.split('\n')[0].strip()[:80]
            section = first_line if len(first_line) > 5 and not first_line.endswith('.') else f"Page {page_num}"

            chunks.append({
                "documentId": document_id,
                "documentTitle": document_title,
                "category": category,
                "chunkIndex": chunk_index,
                "pageNumber": page_num,
                "section": section,
                "text": piece,
                "metadata": {
                    "documentId": document_id,
                    "documentTitle": document_title,
                    "category": category,
                    "pageNumber": page_num,
                    "section": section,
                    "chunkIndex": chunk_index
                }
            })
            chunk_index += 1

    return chunks
