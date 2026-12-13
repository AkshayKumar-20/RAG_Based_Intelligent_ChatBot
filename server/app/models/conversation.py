from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class ConversationCreate(BaseModel):
    title: Optional[str] = "New Conversation"

class ConversationUpdate(BaseModel):
    title: str = Field(..., min_length=1, max_length=120)

class ConversationResponse(BaseModel):
    id: str
    userId: str
    title: str
    createdAt: datetime
    updatedAt: datetime
    messageCount: Optional[int] = 0
