import os
import re
import uuid
from typing import Tuple

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}
MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024 # 25 MB

def sanitize_filename(filename: str) -> str:
    """Strip dangerous characters and keep filename clean and readable."""
    base_name = os.path.basename(filename)
    clean = re.sub(r'[^a-zA-Z0-9_.-]', '_', base_name)
    return clean

def validate_file(filename: str, file_size: int) -> Tuple[bool, str]:
    """Validate file extension and size according to spec."""
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        return False, f"Unsupported file type '{ext}'. Allowed types: PDF, DOCX, TXT."
    if file_size > MAX_FILE_SIZE_BYTES:
        return False, f"File size exceeds limit of {MAX_FILE_SIZE_BYTES // (1024 * 1024)}MB."
    return True, ""

def generate_stored_filename(original_filename: str) -> str:
    """Generate a collision-free stored filename preserving extension."""
    ext = os.path.splitext(original_filename)[1].lower()
    safe_name = sanitize_filename(os.path.splitext(original_filename)[0])[:40]
    unique_id = uuid.uuid4().hex[:8]
    return f"{safe_name}_{unique_id}{ext}"
