import os
import logging
from datetime import datetime, timezone
from typing import Dict, Any, List

from app.rag.text_extractor import extract_text
from app.rag.text_chunker import chunk_document_pages
from app.rag.embedding_generator import generate_embedding
from app.services.vector_service import vector_service
from app.config.database import get_documents_collection, get_document_chunks_collection

logger = logging.getLogger("campusai.document_loader")

class DocumentLoaderPipeline:
    """End-to-end document processing pipeline."""

    async def process_document(self, document_id: str, filepath: str, document_title: str, category: str) -> Dict[str, Any]:
        docs_col = get_documents_collection()
        chunks_col = get_document_chunks_collection()

        try:
            # 1. Update status to PROCESSING
            await docs_col.update_one(
                {"_id": document_id},
                {"$set": {"status": "PROCESSING", "updatedAt": datetime.now(timezone.utc)}}
            )

            # 2. Extract text pages
            if not os.path.exists(filepath):
                raise FileNotFoundError(f"Document file not found at path: {filepath}")

            pages = extract_text(filepath)
            if not pages:
                raise ValueError("No text content could be extracted from the document.")

            # 3. Chunk text pages
            chunks = chunk_document_pages(
                pages=pages,
                document_id=document_id,
                document_title=document_title,
                category=category
            )

            if not chunks:
                raise ValueError("Document contained text, but no valid chunks could be generated.")

            # 4. Generate embeddings and prepare vectors
            vectors_to_upsert = []
            chunk_records_to_insert = []

            for idx, c in enumerate(chunks):
                chunk_id = f"{document_id}_chunk_{idx}"
                embedding = generate_embedding(c["text"])

                vectors_to_upsert.append({
                    "id": chunk_id,
                    "values": embedding,
                    "metadata": {
                        "documentId": document_id,
                        "documentTitle": document_title,
                        "category": category,
                        "pageNumber": c.get("pageNumber", 1),
                        "section": c.get("section", ""),
                        "chunkIndex": idx,
                        "text": c["text"]
                    }
                })

                chunk_records_to_insert.append({
                    "_id": chunk_id,
                    "documentId": document_id,
                    "chunkIndex": idx,
                    "text": c["text"],
                    "pageNumber": c.get("pageNumber", 1),
                    "section": c.get("section", ""),
                    "vectorId": chunk_id,
                    "metadata": c.get("metadata", {}),
                    "createdAt": datetime.now(timezone.utc)
                })

            # 5. Upsert to Vector Database
            await vector_service.upsert_vectors(vectors_to_upsert)

            # 6. Delete old chunks if reprocessing
            await chunks_col.delete_many({"documentId": document_id})

            # 7. Insert new chunks in database
            await chunks_col.insert_many(chunk_records_to_insert)

            # 8. Mark document PROCESSED
            await docs_col.update_one(
                {"_id": document_id},
                {"$set": {
                    "status": "PROCESSED",
                    "chunkCount": len(chunks),
                    "errorMessage": None,
                    "updatedAt": datetime.now(timezone.utc)
                }}
            )

            logger.info(f"Document {document_id} ('{document_title}') successfully processed with {len(chunks)} chunks.")
            return {"status": "PROCESSED", "chunks": len(chunks)}

        except Exception as e:
            logger.error(f"Error processing document {document_id}: {e}", exc_info=True)
            await docs_col.update_one(
                {"_id": document_id},
                {"$set": {
                    "status": "FAILED",
                    "errorMessage": str(e),
                    "updatedAt": datetime.now(timezone.utc)
                }}
            )
            return {"status": "FAILED", "error": str(e)}

document_loader = DocumentLoaderPipeline()
