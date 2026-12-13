import uuid
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
from fastapi import HTTPException, status

from app.config.database import get_conversations_collection, get_messages_collection
from app.models.conversation import ConversationResponse, ConversationCreate, ConversationUpdate
from app.models.message import MessageResponse, MessageCreateRequest, SourceCitation
from app.rag.answer_generator import answer_generator
from app.rag.prompt_builder import normalize_language
from app.services.analytics_service import analytics_service

class ConversationService:
    async def list_conversations(self, user_id: str) -> List[ConversationResponse]:
        col = get_conversations_collection()
        msg_col = get_messages_collection()

        convs = await col.find({"userId": user_id}).sort("updatedAt", -1).to_list()
        results = []
        now = datetime.now(timezone.utc)

        for c in convs:
            c_id = str(c["_id"])
            count = await msg_col.count_documents({"conversationId": c_id})
            results.append(ConversationResponse(
                id=c_id,
                userId=str(c["userId"]),
                title=c.get("title", "New Conversation"),
                createdAt=c.get("createdAt", now),
                updatedAt=c.get("updatedAt", now),
                messageCount=count
            ))
        return results

    async def create_conversation(self, user_id: str, req: ConversationCreate) -> ConversationResponse:
        col = get_conversations_collection()
        now = datetime.now(timezone.utc)
        conv_id = str(uuid.uuid4())

        doc = {
            "_id": conv_id,
            "userId": user_id,
            "title": req.title or "New Conversation",
            "createdAt": now,
            "updatedAt": now
        }
        await col.insert_one(doc)

        return ConversationResponse(
            id=conv_id,
            userId=user_id,
            title=doc["title"],
            createdAt=now,
            updatedAt=now,
            messageCount=0
        )

    async def get_conversation(self, conversation_id: str, user_id: str) -> Dict[str, Any]:
        col = get_conversations_collection()
        msg_col = get_messages_collection()

        conv = await col.find_one({"_id": conversation_id})
        if not conv:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found.")

        # Ensure user ownership (or admin)
        if str(conv.get("userId")) != user_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Unauthorized access to this conversation.")

        msgs = await msg_col.find({"conversationId": conversation_id}).sort("createdAt", 1).to_list()

        now = datetime.now(timezone.utc)
        formatted_msgs = []
        for m in msgs:
            formatted_msgs.append(MessageResponse(
                id=str(m["_id"]),
                conversationId=str(m["conversationId"]),
                userId=str(m.get("userId", "")),
                role=m.get("role", "user"),
                content=m.get("content", ""),
                sources=[SourceCitation(**s) for s in m.get("sources", [])],
                retrievalMetadata=m.get("retrievalMetadata", {}),
                language=m.get("language", "English"),
                createdAt=m.get("createdAt", now)
            ))

        return {
            "conversation": ConversationResponse(
                id=str(conv["_id"]),
                userId=str(conv["userId"]),
                title=conv.get("title", "New Conversation"),
                createdAt=conv.get("createdAt", now),
                updatedAt=conv.get("updatedAt", now),
                messageCount=len(formatted_msgs)
            ),
            "messages": formatted_msgs
        }

    async def update_conversation(self, conversation_id: str, user_id: str, req: ConversationUpdate) -> ConversationResponse:
        col = get_conversations_collection()
        conv = await col.find_one({"_id": conversation_id})
        if not conv:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found.")

        if str(conv.get("userId")) != user_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Unauthorized access to this conversation.")

        now = datetime.now(timezone.utc)
        await col.update_one({"_id": conversation_id}, {"$set": {"title": req.title.strip(), "updatedAt": now}})
        updated = await col.find_one({"_id": conversation_id})

        return ConversationResponse(
            id=str(updated["_id"]),
            userId=str(updated["userId"]),
            title=updated["title"],
            createdAt=updated.get("createdAt", now),
            updatedAt=now
        )

    async def delete_conversation(self, conversation_id: str, user_id: str) -> Dict[str, str]:
        col = get_conversations_collection()
        msg_col = get_messages_collection()

        conv = await col.find_one({"_id": conversation_id})
        if not conv:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found.")

        if str(conv.get("userId")) != user_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Unauthorized access to this conversation.")

        await msg_col.delete_many({"conversationId": conversation_id})
        await col.delete_one({"_id": conversation_id})

        return {"message": "Conversation deleted successfully.", "conversationId": conversation_id}

    async def send_message(
        self,
        conversation_id: str,
        user_id: str,
        req: MessageCreateRequest
    ) -> Dict[str, Any]:
        conv_col = get_conversations_collection()
        msg_col = get_messages_collection()

        conv = await conv_col.find_one({"_id": conversation_id})
        if not conv:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found.")

        if str(conv.get("userId")) != user_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Unauthorized access to this conversation.")

        now = datetime.now(timezone.utc)

        # 1. Insert user message
        norm_lang = normalize_language(req.language)
        user_msg_id = str(uuid.uuid4())
        user_msg_doc = {
            "_id": user_msg_id,
            "conversationId": conversation_id,
            "userId": user_id,
            "role": "user",
            "content": req.content.strip(),
            "sources": [],
            "retrievalMetadata": {},
            "language": norm_lang,
            "createdAt": now
        }
        await msg_col.insert_one(user_msg_doc)

        # 2. Fetch past conversation history
        prior_msgs = await msg_col.find({"conversationId": conversation_id}).sort("createdAt", 1).to_list()
        conv_history = [{"role": m.get("role", "user"), "content": m.get("content", "")} for m in prior_msgs[:-1]]

        # 3. Run RAG Pipeline
        rag_result = await answer_generator.generate(
            question=req.content.strip(),
            conversation_history=conv_history,
            language=norm_lang,
            document_id=req.documentId
        )

        # 4. Insert assistant message
        assistant_msg_id = str(uuid.uuid4())
        assistant_time = datetime.now(timezone.utc)
        assistant_msg_doc = {
            "_id": assistant_msg_id,
            "conversationId": conversation_id,
            "userId": user_id,
            "role": "assistant",
            "content": rag_result["answer"],
            "sources": rag_result["sources"],
            "retrievalMetadata": rag_result.get("retrievalMetadata", {}),
            "language": norm_lang,
            "createdAt": assistant_time
        }
        await msg_col.insert_one(assistant_msg_doc)

        # 5. Auto-rename conversation title if it's currently default
        current_title = conv.get("title", "")
        if current_title in ["New Conversation", "", None]:
            words = req.content.strip().split()
            new_title = " ".join(words[:6])
            if len(new_title) > 40:
                new_title = new_title[:40] + "..."
            await conv_col.update_one(
                {"_id": conversation_id},
                {"$set": {"title": new_title, "updatedAt": assistant_time}}
            )
        else:
            await conv_col.update_one(
                {"_id": conversation_id},
                {"$set": {"updatedAt": assistant_time}}
            )

        # 6. Record Query Analytics
        source_doc_titles = [s["documentTitle"] for s in rag_result["sources"]]
        category = rag_result["sources"][0]["category"] if rag_result["sources"] else "General"
        await analytics_service.record_query(
            user_id=user_id,
            question=req.content.strip(),
            category=category,
            retrieved_docs=source_doc_titles,
            retrieval_score=rag_result.get("confidence", 0.0),
            was_answered=rag_result.get("was_answered", True)
        )

        return {
            "userMessage": MessageResponse(
                id=user_msg_id,
                conversationId=conversation_id,
                userId=user_id,
                role="user",
                content=user_msg_doc["content"],
                sources=[],
                retrievalMetadata={},
                language=user_msg_doc["language"],
                createdAt=now
            ),
            "assistantMessage": MessageResponse(
                id=assistant_msg_id,
                conversationId=conversation_id,
                userId=user_id,
                role="assistant",
                content=assistant_msg_doc["content"],
                sources=[SourceCitation(**s) for s in assistant_msg_doc["sources"]],
                retrievalMetadata=assistant_msg_doc["retrievalMetadata"],
                language=assistant_msg_doc["language"],
                createdAt=assistant_time
            )
        }

conversation_service = ConversationService()
