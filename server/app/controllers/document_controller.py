from typing import List, Optional, Dict, Any
from fastapi import UploadFile
from app.services.document_service import document_service
from app.models.document import DocumentResponse, DocumentMetadataUpdate

class DocumentController:
    async def upload_document(
        self,
        file: UploadFile,
        name: Optional[str],
        description: Optional[str],
        category: str,
        current_user: dict
    ) -> DocumentResponse:
        return await document_service.upload_document(
            file=file,
            name=name,
            description=description,
            category=category,
            user_id=current_user["id"],
            user_name=current_user.get("name", "Admin")
        )

    async def list_documents(
        self,
        category: Optional[str] = None,
        search: Optional[str] = None,
        status_filter: Optional[str] = None
    ) -> List[DocumentResponse]:
        return await document_service.list_documents(
            category=category,
            search=search,
            status_filter=status_filter
        )

    async def get_document(self, document_id: str) -> DocumentResponse:
        return await document_service.get_document(document_id)

    async def update_document(self, document_id: str, req: DocumentMetadataUpdate) -> DocumentResponse:
        return await document_service.update_document_metadata(document_id, req)

    async def reprocess_document(self, document_id: str) -> DocumentResponse:
        return await document_service.reprocess_document(document_id)

    async def delete_document(self, document_id: str) -> Dict[str, Any]:
        return await document_service.delete_document(document_id)

document_controller = DocumentController()
