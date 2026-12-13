from typing import Dict, Any, Optional
from pydantic import BaseModel, Field
from app.services.rag_service import rag_service

class RAGQueryRequest(BaseModel):
    question: str = Field(..., min_length=1)
    language: Optional[str] = "English"
    category: Optional[str] = None
    documentId: Optional[str] = None

class RAGRetrieveRequest(BaseModel):
    query: str = Field(..., min_length=1)
    top_k: Optional[int] = 4
    category: Optional[str] = None
    documentId: Optional[str] = None

class RAGController:
    async def query(self, req: RAGQueryRequest) -> Dict[str, Any]:
        return await rag_service.query_knowledge_base(
            question=req.question,
            language=req.language or "English",
            category=req.category,
            document_id=req.documentId
        )

    async def retrieve(self, req: RAGRetrieveRequest) -> Dict[str, Any]:
        return await rag_service.retrieve_chunks(
            query=req.query,
            top_k=req.top_k,
            category=req.category,
            document_id=req.documentId
        )

    async def get_status(self) -> Dict[str, Any]:
        return await rag_service.get_system_status()

    async def query_document(self, document_id: str, req: RAGQueryRequest) -> Dict[str, Any]:
        return await rag_service.query_single_document(
            document_id=document_id,
            question=req.question,
            language=req.language or "English"
        )

rag_controller = RAGController()
