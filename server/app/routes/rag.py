from fastapi import APIRouter, Depends
from typing import Dict, Any
from app.controllers.rag_controller import (
    rag_controller,
    RAGQueryRequest,
    RAGRetrieveRequest
)
from app.middleware.auth import get_optional_user

router = APIRouter(prefix="/rag", tags=["RAG Pipeline"])

@router.post("/query")
async def rag_query(req: RAGQueryRequest, current_user: dict = Depends(get_optional_user)):
    return await rag_controller.query(req)

@router.post("/retrieve")
async def rag_retrieve(req: RAGRetrieveRequest, current_user: dict = Depends(get_optional_user)):
    return await rag_controller.retrieve(req)

@router.get("/status")
async def rag_status():
    return await rag_controller.get_status()

@router.post("/document/{document_id}/query")
async def query_document(
    document_id: str,
    req: RAGQueryRequest,
    current_user: dict = Depends(get_optional_user)
):
    return await rag_controller.query_document(document_id, req)
