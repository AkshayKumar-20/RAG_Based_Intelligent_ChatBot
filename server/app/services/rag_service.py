from typing import Dict, Any, List, Optional
from fastapi import HTTPException, status
from app.rag.answer_generator import answer_generator
from app.rag.retriever import retriever
from app.rag.source_formatter import format_sources
from app.services.vector_service import vector_service
from app.services.ai_service import ai_service
from app.config.database import get_document_chunks_collection, get_documents_collection
from app.config.settings import settings

class RAGService:
    async def query_knowledge_base(
        self,
        question: str,
        language: str = "English",
        category: Optional[str] = None,
        document_id: Optional[str] = None
    ) -> Dict[str, Any]:
        return await answer_generator.generate(
            question=question,
            language=language,
            category=category,
            document_id=document_id
        )

    async def retrieve_chunks(
        self,
        query: str,
        top_k: Optional[int] = None,
        category: Optional[str] = None,
        document_id: Optional[str] = None
    ) -> Dict[str, Any]:
        chunks = await retriever.retrieve(
            query=query,
            top_k=top_k,
            category=category,
            document_id=document_id
        )
        sources = format_sources(chunks)
        return {
            "query": query,
            "count": len(chunks),
            "sources": sources,
            "rawChunks": [
                {
                    "id": c.get("id"),
                    "text": c.get("text"),
                    "score": c.get("score"),
                    "pageNumber": c.get("pageNumber"),
                    "section": c.get("section"),
                    "documentId": c.get("documentId"),
                    "documentTitle": c.get("documentTitle"),
                    "category": c.get("category")
                } for c in chunks
            ]
        }

    async def query_single_document(
        self,
        document_id: str,
        question: str,
        language: str = "English"
    ) -> Dict[str, Any]:
        docs_col = get_documents_collection()
        doc = await docs_col.find_one({"_id": document_id})
        if not doc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found.")

        result = await answer_generator.generate(
            question=question,
            document_id=document_id,
            language=language
        )
        result["restrictedToDocument"] = {
            "id": str(doc["_id"]),
            "name": doc.get("name")
        }
        return result

    async def get_system_status(self) -> Dict[str, Any]:
        chunks_col = get_document_chunks_collection()
        docs_col = get_documents_collection()

        total_chunks = await chunks_col.count_documents({})
        total_docs = await docs_col.count_documents({"status": "PROCESSED"})

        return {
            "status": "operational",
            "aiProvider": {
                "geminiConfigured": bool(settings.GEMINI_API_KEY),
                "openrouterConfigured": bool(settings.OPENROUTER_API_KEY),
                "activeModel": settings.GEMINI_MODEL,
                "embeddingModel": settings.GEMINI_EMBEDDING_MODEL
            },
            "vectorDatabase": {
                "type": "pinecone" if vector_service.is_pinecone else "local_vector_index",
                "indexName": settings.PINECONE_INDEX if vector_service.is_pinecone else "local_index",
                "totalVectorsIndexed": len(vector_service.local_index.vectors) if not vector_service.is_pinecone else "remote"
            },
            "knowledgeBase": {
                "processedDocuments": total_docs,
                "totalChunks": total_chunks,
                "similarityThreshold": settings.SIMILARITY_THRESHOLD,
                "topK": settings.TOP_K
            }
        }

rag_service = RAGService()
