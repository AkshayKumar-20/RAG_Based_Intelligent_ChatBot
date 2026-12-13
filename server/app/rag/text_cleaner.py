import re
import unicodedata

def clean_text(text: str) -> str:
    """Clean and normalize extracted document text."""
    if not text:
        return ""

    # Normalize unicode characters (NFKC)
    text = unicodedata.normalize("NFKC", text)

    # Replace null bytes or control characters except newlines and tabs
    text = re.sub(r'[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]', '', text)

    # Normalize line breaks
    text = text.replace('\r\n', '\n').replace('\r', '\n')

    # Replace multiple spaces with single space
    text = re.sub(r'[ \t]+', ' ', text)

    # Replace more than 2 consecutive newlines with 2 newlines
    text = re.sub(r'\n{3,}', '\n\n', text)

    # Trim leading/trailing whitespace
    return text.strip()
