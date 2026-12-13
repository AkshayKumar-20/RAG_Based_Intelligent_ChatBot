from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime

class FeedbackCreateRequest(BaseModel):
    conversationId: str
    messageId: str
    rating: Literal["positive", "negative"]
    comment: Optional[str] = Field(None, max_length=1000)

class FeedbackResponse(BaseModel):
    id: str
    userId: str
    userEmail: Optional[str] = None
    conversationId: str
    messageId: str
    rating: Literal["positive", "negative"]
    comment: Optional[str] = None
    createdAt: datetime
