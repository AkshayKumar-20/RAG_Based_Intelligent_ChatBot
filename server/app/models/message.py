from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any, Literal
from datetime import datetime

class SourceCitation(BaseModel):
    documentId: str
    documentTitle: str
    category: Optional[str] = "General"
    pageNumber: Optional[int] = 1
    section: Optional[str] = None
    chunkIndex: Optional[int] = 0
    textSnippet: Optional[str] = None
    similarityScore: Optional[float] = 0.0

class MessageCreateRequest(BaseModel):
    content: str = Field(..., min_length=1)
    language: Optional[str] = "English"
    documentId: Optional[str] = None # When in document-specific chat mode

class MessageResponse(BaseModel):
    id: str
    conversationId: str
    userId: str
    role: Literal["user", "assistant", "system"]
    content: str
    sources: List[SourceCitation] = []
    retrievalMetadata: Dict[str, Any] = {}
    language: str = "English"
    createdAt: datetime
