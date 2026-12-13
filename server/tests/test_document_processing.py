import pytest
import os
from app.rag.text_cleaner import clean_text
from app.rag.text_chunker import recursive_split_text, chunk_document_pages
from app.rag.text_extractor import extract_text

def test_clean_text():
    dirty = "Hello   world!\r\n\r\n\nThis  is a   test.\x00"
    cleaned = clean_text(dirty)
    assert "\x00" not in cleaned
    assert "Hello world!" in cleaned
    assert "This is a test." in cleaned

def test_recursive_split():
    long_text = "Paragraph 1 is here.\n\nParagraph 2 contains detailed info.\n\nParagraph 3 wraps it up."
    chunks = recursive_split_text(long_text, max_chunk_chars=50, overlap_chars=10)
    assert len(chunks) >= 2
    for c in chunks:
        assert len(c) <= 60

def test_extract_txt_file():
    sample_path = os.path.join("sample_docs", "admissions_guidelines_2026.txt")
    if os.path.exists(sample_path):
        pages = extract_text(sample_path)
        assert len(pages) >= 1
        assert "ADMISSION GUIDELINES" in pages[0]["text"]
