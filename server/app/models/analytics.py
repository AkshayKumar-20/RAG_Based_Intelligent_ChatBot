from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class QueryAnalyticsRecord(BaseModel):
    id: Optional[str] = None
    userId: str
    question: str
    category: str = "General"
    retrievedDocuments: List[str] = []
    retrievalScore: float = 0.0
    wasAnswered: bool = True
    createdAt: datetime

class AdminDashboardStats(BaseModel):
    totalDocuments: int
    processedDocuments: int
    failedDocuments: int
    totalStudents: int
    totalConversations: int
    totalQuestions: int
    positiveFeedbackCount: int
    negativeFeedbackCount: int
    feedbackSatisfactionRate: float
    mostAskedCategories: List[dict]
    frequentlyAskedQuestions: List[dict]
    recentDocumentUploads: List[dict]
    recentUnansweredQuestions: List[dict]
