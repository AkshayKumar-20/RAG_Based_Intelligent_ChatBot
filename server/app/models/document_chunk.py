from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime

class DocumentChunkModel(BaseModel):
    id: Optional[str] = None
    documentId: str
    chunkIndex: int
    text: str
    pageNumber: Optional[int] = 1
    vectorId: Optional[str] = None
    metadata: Dict[str, Any] = {}
    createdAt: datetime
