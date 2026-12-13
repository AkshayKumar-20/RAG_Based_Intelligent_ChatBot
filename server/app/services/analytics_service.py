import uuid
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
from collections import Counter
from app.config.database import (
    get_users_collection,
    get_documents_collection,
    get_conversations_collection,
    get_messages_collection,
    get_feedback_collection,
    get_analytics_collection
)
from app.models.feedback import FeedbackCreateRequest, FeedbackResponse
from app.models.analytics import AdminDashboardStats

class AnalyticsService:
    async def record_query(
        self,
        user_id: str,
        question: str,
        category: str,
        retrieved_docs: List[str],
        retrieval_score: float,
        was_answered: bool
    ):
        col = get_analytics_collection()
        now = datetime.now(timezone.utc)
        record = {
            "_id": str(uuid.uuid4()),
            "userId": user_id,
            "question": question,
            "category": category or "General",
            "retrievedDocuments": retrieved_docs,
            "retrievalScore": round(float(retrieval_score), 4),
            "wasAnswered": was_answered,
            "createdAt": now
        }
        await col.insert_one(record)

    async def submit_feedback(self, user_id: str, user_email: str, req: FeedbackCreateRequest) -> FeedbackResponse:
        col = get_feedback_collection()
        now = datetime.now(timezone.utc)
        record = {
            "_id": str(uuid.uuid4()),
            "userId": user_id,
            "userEmail": user_email,
            "conversationId": req.conversationId,
            "messageId": req.messageId,
            "rating": req.rating,
            "comment": req.comment.strip() if req.comment else None,
            "createdAt": now
        }
        await col.insert_one(record)
        return FeedbackResponse(
            id=record["_id"],
            userId=user_id,
            userEmail=user_email,
            conversationId=record["conversationId"],
            messageId=record["messageId"],
            rating=record["rating"],
            comment=record["comment"],
            createdAt=now
        )

    async def get_feedback_list(self) -> List[FeedbackResponse]:
        col = get_feedback_collection()
        items = await col.find().sort("createdAt", -1).limit(100).to_list()
        now = datetime.now(timezone.utc)
        return [
            FeedbackResponse(
                id=str(f["_id"]),
                userId=str(f.get("userId", "")),
                userEmail=f.get("userEmail"),
                conversationId=str(f.get("conversationId", "")),
                messageId=str(f.get("messageId", "")),
                rating=f.get("rating", "positive"),
                comment=f.get("comment"),
                createdAt=f.get("createdAt", now)
            ) for f in items
        ]

    async def get_unanswered_questions(self, limit: int = 20) -> List[Dict[str, Any]]:
        col = get_analytics_collection()
        unanswered = await col.find({"wasAnswered": False}).sort("createdAt", -1).limit(limit).to_list()
        now = datetime.now(timezone.utc)
        return [
            {
                "id": str(u["_id"]),
                "question": u.get("question", ""),
                "category": u.get("category", "General"),
                "createdAt": u.get("createdAt", now),
                "retrievalScore": u.get("retrievalScore", 0.0)
            } for u in unanswered
        ]

    async def get_dashboard_stats(self) -> AdminDashboardStats:
        docs_col = get_documents_collection()
        users_col = get_users_collection()
        conv_col = get_conversations_collection()
        feedback_col = get_feedback_collection()
        analytics_col = get_analytics_collection()

        total_docs = await docs_col.count_documents({})
        processed_docs = await docs_col.count_documents({"status": "PROCESSED"})
        failed_docs = await docs_col.count_documents({"status": "FAILED"})

        total_students = await users_col.count_documents({"role": "student"})
        total_convs = await conv_col.count_documents({})
        total_questions = await analytics_col.count_documents({})

        pos_feedback = await feedback_col.count_documents({"rating": "positive"})
        neg_feedback = await feedback_col.count_documents({"rating": "negative"})
        total_feedback = pos_feedback + neg_feedback
        sat_rate = round((pos_feedback / total_feedback * 100), 1) if total_feedback > 0 else 100.0

        # Query analytics aggregations
        queries = await analytics_col.find().to_list(500)
        category_counts = Counter(q.get("category", "General") for q in queries)
        most_asked_categories = [{"category": k, "count": v} for k, v in category_counts.most_common(6)]

        question_counts = Counter(q.get("question", "").strip() for q in queries if q.get("question"))
        frequently_asked = [{"question": k, "count": v} for k, v in question_counts.most_common(5)]

        recent_docs = await docs_col.find().sort("createdAt", -1).limit(5).to_list()
        recent_uploads = [
            {
                "id": str(d["_id"]),
                "name": d.get("name", "Document"),
                "category": d.get("category", "General"),
                "status": d.get("status", "UPLOADED"),
                "chunkCount": d.get("chunkCount", 0),
                "createdAt": d.get("createdAt")
            } for d in recent_docs
        ]

        recent_unanswered = await self.get_unanswered_questions(5)

        return AdminDashboardStats(
            totalDocuments=total_docs,
            processedDocuments=processed_docs,
            failedDocuments=failed_docs,
            totalStudents=total_students,
            totalConversations=total_convs,
            totalQuestions=total_questions,
            positiveFeedbackCount=pos_feedback,
            negativeFeedbackCount=neg_feedback,
            feedbackSatisfactionRate=sat_rate,
            mostAskedCategories=most_asked_categories,
            frequentlyAskedQuestions=frequently_asked,
            recentDocumentUploads=recent_uploads,
            recentUnansweredQuestions=recent_unanswered
        )

analytics_service = AnalyticsService()
