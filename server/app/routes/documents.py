from fastapi import APIRouter, Depends, UploadFile, File, Form, Query
from typing import List, Optional, Dict, Any
from app.controllers.document_controller import document_controller
from app.models.document import DocumentResponse, DocumentMetadataUpdate
from app.middleware.auth import get_current_user
from app.middleware.admin import require_admin

router = APIRouter(prefix="/documents", tags=["Document Management"])

@router.get("", response_model=List[DocumentResponse])
async def list_documents(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    return await document_controller.list_documents(
        category=category,
        search=search,
        status_filter=status
    )

@router.post("", response_model=DocumentResponse)
async def upload_document(
    file: UploadFile = File(...),
    name: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    category: str = Form("General"),
    admin_user: dict = Depends(require_admin)
):
    return await document_controller.upload_document(
        file=file,
        name=name,
        description=description,
        category=category,
        current_user=admin_user
    )

@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: str,
    current_user: dict = Depends(get_current_user)
):
    return await document_controller.get_document(document_id)

@router.put("/{document_id}", response_model=DocumentResponse)
async def update_document(
    document_id: str,
    req: DocumentMetadataUpdate,
    admin_user: dict = Depends(require_admin)
):
    return await document_controller.update_document(document_id, req)

@router.post("/{document_id}/process", response_model=DocumentResponse)
async def reprocess_document(
    document_id: str,
    admin_user: dict = Depends(require_admin)
):
    return await document_controller.reprocess_document(document_id)

@router.get("/{document_id}/status")
async def get_document_status(
    document_id: str,
    current_user: dict = Depends(get_current_user)
):
    doc = await document_controller.get_document(document_id)
    return {
        "documentId": doc.id,
        "name": doc.name,
        "status": doc.status,
        "chunkCount": doc.chunkCount,
        "errorMessage": doc.errorMessage,
        "updatedAt": doc.updatedAt
    }

@router.delete("/{document_id}")
async def delete_document(
    document_id: str,
    admin_user: dict = Depends(require_admin)
):
    return await document_controller.delete_document(document_id)
