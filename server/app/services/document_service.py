import os
import uuid
import logging
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from fastapi import HTTPException, status, UploadFile

from app.config.settings import settings
from app.config.database import get_documents_collection, get_document_chunks_collection
from app.models.document import DocumentResponse, DocumentMetadataUpdate
from app.utils.file_utils import validate_file, generate_stored_filename
from app.rag.document_loader import document_loader
from app.services.vector_service import vector_service

logger = logging.getLogger("campusai.document_service")

class DocumentService:
    async def upload_document(
        self,
        file: UploadFile,
        name: Optional[str],
        description: Optional[str],
        category: str,
        user_id: str,
        user_name: str
    ) -> DocumentResponse:
        # Read content to check size
        content = await file.read()
        file_size = len(content)

        valid, err = validate_file(file.filename, file_size)
        if not valid:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=err)

        stored_filename = generate_stored_filename(file.filename)
        stored_path = os.path.join(settings.UPLOAD_DIR, stored_filename)

        with open(stored_path, "wb") as f:
            f.write(content)

        doc_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc)
        doc_name = (name or file.filename).strip()

        doc_data = {
            "_id": doc_id,
            "name": doc_name,
            "description": description or "",
            "category": category or "General",
            "fileType": os.path.splitext(file.filename)[1].lower(),
            "fileSize": file_size,
            "filePath": stored_path,
            "status": "UPLOADED",
            "errorMessage": None,
            "chunkCount": 0,
            "uploadedBy": user_id,
            "uploadedByName": user_name,
            "version": 1,
            "createdAt": now,
            "updatedAt": now
        }

        docs_col = get_documents_collection()
        await docs_col.insert_one(doc_data)

        # Trigger processing pipeline
        await document_loader.process_document(
            document_id=doc_id,
            filepath=stored_path,
            document_title=doc_name,
            category=doc_data["category"]
        )

        updated = await docs_col.find_one({"_id": doc_id})
        return self._format_doc(updated)

    async def list_documents(
        self,
        category: Optional[str] = None,
        search: Optional[str] = None,
        status_filter: Optional[str] = None
    ) -> List[DocumentResponse]:
        docs_col = get_documents_collection()
        query = {}

        if category and category != "All":
            query["category"] = category
        if status_filter and status_filter != "All":
            query["status"] = status_filter

        docs = await docs_col.find(query).sort("createdAt", -1).to_list()

        # Apply in-memory text search if needed
        if search and search.strip():
            s = search.strip().lower()
            docs = [d for d in docs if s in d.get("name", "").lower() or s in d.get("description", "").lower()]

        return [self._format_doc(d) for d in docs]

    async def get_document(self, document_id: str) -> DocumentResponse:
        docs_col = get_documents_collection()
        doc = await docs_col.find_one({"_id": document_id})
        if not doc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found.")
        return self._format_doc(doc)

    async def update_document_metadata(self, document_id: str, update_req: DocumentMetadataUpdate) -> DocumentResponse:
        docs_col = get_documents_collection()
        doc = await docs_col.find_one({"_id": document_id})
        if not doc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found.")

        updates = {"updatedAt": datetime.now(timezone.utc)}
        if update_req.name is not None:
            updates["name"] = update_req.name.strip()
        if update_req.description is not None:
            updates["description"] = update_req.description.strip()
        if update_req.category is not None:
            updates["category"] = update_req.category

        await docs_col.update_one({"_id": document_id}, {"$set": updates})
        updated = await docs_col.find_one({"_id": document_id})
        return self._format_doc(updated)

    async def reprocess_document(self, document_id: str) -> DocumentResponse:
        docs_col = get_documents_collection()
        doc = await docs_col.find_one({"_id": document_id})
        if not doc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found.")

        filepath = doc.get("filePath")
        if not filepath or not os.path.exists(filepath):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Source document file is missing on server.")

        # Re-process document
        await document_loader.process_document(
            document_id=document_id,
            filepath=filepath,
            document_title=doc["name"],
            category=doc.get("category", "General")
        )

        updated = await docs_col.find_one({"_id": document_id})
        return self._format_doc(updated)

    async def delete_document(self, document_id: str) -> Dict[str, Any]:
        docs_col = get_documents_collection()
        chunks_col = get_document_chunks_collection()

        doc = await docs_col.find_one({"_id": document_id})
        if not doc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found.")

        # 1. Delete associated vectors from vector store
        deleted_vectors = await vector_service.delete_by_document_id(document_id)

        # 2. Delete chunk documents from DB
        await chunks_col.delete_many({"documentId": document_id})

        # 3. Delete physical file if exists
        filepath = doc.get("filePath")
        if filepath and os.path.exists(filepath):
            try:
                os.remove(filepath)
            except Exception:
                pass

        # 4. Delete document record
        await docs_col.delete_one({"_id": document_id})

        return {
            "message": "Document and associated vectors successfully deleted.",
            "documentId": document_id,
            "deletedVectors": deleted_vectors
        }

    async def ensure_sample_documents(self):
        """
        Idempotent startup verification:
        Ensures the 5 official college sample documents are uploaded, processed,
        and indexed into MongoDB and the vector collection.
        If a document is already successfully PROCESSED with chunks in the database,
        it skips reprocessing without duplicating.
        """
        docs_col = get_documents_collection()
        chunks_col = get_document_chunks_collection()

        server_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        sample_dir = os.path.join(server_root, "sample_docs")

        if not os.path.exists(sample_dir):
            logger.warning(f"sample_docs directory not found at {sample_dir}")
            return

        for item in SAMPLE_DOCS:
            try:
                filepath = os.path.join(sample_dir, item["filename"])
                if not os.path.exists(filepath):
                    logger.warning(f"Sample file does not exist: {filepath}")
                    continue

                existing = await docs_col.find_one({"name": item["name"]})
                doc_id = existing["_id"] if existing else f"doc_{item['category'].lower()}_2026"

                # Check if already processed with existing chunks
                if existing and existing.get("status") == "PROCESSED":
                    chunk_count = await chunks_col.count_documents({"documentId": doc_id})
                    if chunk_count > 0:
                        continue

                file_size = os.path.getsize(filepath)
                now = datetime.now(timezone.utc)
                doc_record = {
                    "_id": doc_id,
                    "name": item["name"],
                    "description": item["description"],
                    "category": item["category"],
                    "fileType": ".txt",
                    "fileSize": file_size,
                    "filePath": filepath,
                    "status": "PROCESSING",
                    "chunkCount": 0,
                    "uploadedBy": "admin_default_id",
                    "uploadedByName": "Campus Administrator",
                    "version": 1,
                    "createdAt": existing.get("createdAt", now) if existing else now,
                    "updatedAt": now
                }

                if existing:
                    await docs_col.update_one({"_id": doc_id}, {"$set": doc_record})
                else:
                    await docs_col.insert_one(doc_record)

                logger.info(f"Auto-ingesting sample document [{item['category']}]: '{item['name']}'...")
                res = await document_loader.process_document(
                    document_id=doc_id,
                    filepath=filepath,
                    document_title=item["name"],
                    category=item["category"]
                )
                logger.info(f"Auto-ingestion completed for '{item['name']}': status={res.get('status')}, chunks={res.get('chunks')}")

            except Exception as e:
                logger.error(f"Failed to auto-ingest sample document '{item.get('name')}': {e}", exc_info=True)

    def _format_doc(self, doc: dict) -> DocumentResponse:
        now = datetime.now(timezone.utc)
        return DocumentResponse(
            id=str(doc["_id"]),
            name=doc.get("name", "Untitled Document"),
            description=doc.get("description", ""),
            category=doc.get("category", "General"),
            fileType=doc.get("fileType", ".txt"),
            fileSize=doc.get("fileSize", 0),
            filePath=doc.get("filePath"),
            status=doc.get("status", "UPLOADED"),
            errorMessage=doc.get("errorMessage"),
            chunkCount=doc.get("chunkCount", 0),
            uploadedBy=str(doc.get("uploadedBy", "")),
            uploadedByName=doc.get("uploadedByName", "Admin"),
            version=doc.get("version", 1),
            createdAt=doc.get("createdAt", now),
            updatedAt=doc.get("updatedAt", now)
        )

SAMPLE_DOCS = [
    {
        "filename": "admissions_guidelines_2026.txt",
        "name": "B.Tech & PG Admission Guidelines 2026",
        "description": "Comprehensive admission rules, branch seats, cutoffs, eligibility criteria, and required certificates for Academic Year 2026-2027.",
        "category": "Admissions"
    },
    {
        "filename": "fee_structure_2026_2027.txt",
        "name": "Annual Tuition & Institutional Fee Structure 2026-2027",
        "description": "Official tuition fees across all departments, one-time fees, exam fees, merit scholarships, and refund policies.",
        "category": "Fees"
    },
    {
        "filename": "hostel_rules_and_facilities.txt",
        "name": "Hostel Rules, Curfew Timings & Accommodation 2026",
        "description": "Hostel room charges, dining hall schedules, biometric curfew rules, out-pass procedures, and student amenities.",
        "category": "Hostel"
    },
    {
        "filename": "examination_and_grading_policy.txt",
        "name": "Academic Regulations, Attendance & Grading Policy",
        "description": "Mandatory 75% attendance policy, medical condonation, 10-point GPA scale, internal/external marks, and exam schedules.",
        "category": "Exams"
    },
    {
        "filename": "placements_and_internships_2026.txt",
        "name": "Placement Eligibility, Internship Guidelines & CDPC Policy",
        "description": "Eligibility CGPA criteria, One Student-One Job policy, summer internships, top recruiting companies, and average packages.",
        "category": "Placements"
    }
]

document_service = DocumentService()
