import os
from typing import List, Dict, Any
import logging
from app.rag.text_cleaner import clean_text

logger = logging.getLogger("campusai.extractor")

def extract_from_pdf(filepath: str) -> List[Dict[str, Any]]:
    """Extract text from PDF using PyMuPDF (fitz), returning pages with numbers."""
    pages = []
    try:
        import fitz # PyMuPDF
        doc = fitz.open(filepath)
        for page_idx in range(len(doc)):
            page = doc[page_idx]
            text = page.get_text("text")
            cleaned = clean_text(text)
            if cleaned:
                pages.append({
                    "page_number": page_idx + 1,
                    "text": cleaned
                })
        doc.close()
    except Exception as e:
        logger.error(f"Error extracting PDF with PyMuPDF from {filepath}: {e}")
        raise ValueError(f"Failed to extract PDF text: {str(e)}")
    return pages

def extract_from_docx(filepath: str) -> List[Dict[str, Any]]:
    """Extract text from DOCX using python-docx."""
    pages = []
    try:
        import docx
        doc = docx.Document(filepath)
        full_text = []
        for para in doc.paragraphs:
            if para.text.strip():
                full_text.append(para.text.strip())
        for table in doc.tables:
            for row in table.rows:
                row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                if row_text:
                    full_text.append(row_text)

        cleaned = clean_text("\n\n".join(full_text))
        if cleaned:
            pages.append({
                "page_number": 1,
                "text": cleaned
            })
    except Exception as e:
        logger.error(f"Error extracting DOCX from {filepath}: {e}")
        raise ValueError(f"Failed to extract DOCX text: {str(e)}")
    return pages

def extract_from_txt(filepath: str) -> List[Dict[str, Any]]:
    """Extract text from plain text files."""
    pages = []
    try:
        content = None
        for enc in ["utf-8", "utf-8-sig", "latin-1", "cp1252"]:
            try:
                with open(filepath, "r", encoding=enc) as f:
                    content = f.read()
                break
            except UnicodeDecodeError:
                continue

        if content is None:
            raise ValueError("Unable to decode text file with supported encodings.")

        cleaned = clean_text(content)
        if cleaned:
            pages.append({
                "page_number": 1,
                "text": cleaned
            })
    except Exception as e:
        logger.error(f"Error reading text file {filepath}: {e}")
        raise ValueError(f"Failed to read TXT file: {str(e)}")
    return pages

def extract_text(filepath: str) -> List[Dict[str, Any]]:
    """Master extractor delegating by file extension."""
    ext = os.path.splitext(filepath)[1].lower()
    if ext == ".pdf":
        return extract_from_pdf(filepath)
    elif ext == ".docx":
        return extract_from_docx(filepath)
    elif ext == ".txt":
        return extract_from_txt(filepath)
    else:
        raise ValueError(f"Unsupported document format: '{ext}'. Supported: .pdf, .docx, .txt")
