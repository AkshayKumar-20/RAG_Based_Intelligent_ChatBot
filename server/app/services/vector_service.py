import os
import json
import math
import logging
from typing import List, Dict, Any, Optional
from app.config.settings import settings
from app.config.database import get_vectors_collection

logger = logging.getLogger("campusai.vector_service")

class LocalVectorIndex:
    """Local file-based vector store fallback with cosine similarity search and metadata filtering."""
    def __init__(self, storage_path: str):
        self.storage_path = storage_path
        self.vectors: Dict[str, Dict[str, Any]] = {}
        self._load()

    def _load(self):
        if os.path.exists(self.storage_path):
            try:
                with open(self.storage_path, "r", encoding="utf-8") as f:
                    self.vectors = json.load(f)
            except Exception as e:
                logger.warning(f"Failed to load local vector store from {self.storage_path}: {e}")
                self.vectors = {}
        else:
            self.vectors = {}

    def _save(self):
        try:
            os.makedirs(os.path.dirname(self.storage_path), exist_ok=True)
            with open(self.storage_path, "w", encoding="utf-8") as f:
                json.dump(self.vectors, f)
        except Exception as e:
            logger.error(f"Failed to save local vector store to {self.storage_path}: {e}")

    def upsert(self, items: List[Dict[str, Any]]):
        self._load()
        for item in items:
            self.vectors[item["id"]] = {
                "id": item["id"],
                "values": item["values"],
                "metadata": item.get("metadata", {})
            }
        self._save()

    def query(
        self,
        query_vector: List[float],
        top_k: int = 4,
        filter_dict: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        self._load()
        if not self.vectors:
            return []

        results = []
        for vec_id, item in self.vectors.items():
            metadata = item.get("metadata", {})

            if filter_dict:
                match = True
                for k, v in filter_dict.items():
                    if metadata.get(k) != v:
                        match = False
                        break
                if not match:
                    continue

            stored_vec = item.get("values", [])
            if not stored_vec:
                continue

            dot_product = sum(a * b for a, b in zip(query_vector, stored_vec))
            score = max(0.0, min(1.0, (dot_product + 1.0) / 2.0 if dot_product < 0 else dot_product))

            results.append({
                "id": vec_id,
                "score": round(score, 4),
                "metadata": metadata
            })

        results.sort(key=lambda x: x["score"], reverse=True)
        return results[:top_k]

    def delete_by_document(self, document_id: str) -> int:
        self._load()
        to_delete = [
            vid for vid, item in self.vectors.items()
            if item.get("metadata", {}).get("documentId") == document_id
        ]
        for vid in to_delete:
            del self.vectors[vid]
        if to_delete:
            self._save()
        return len(to_delete)


class VectorService:
    """
    Unified Vector Database Service:
    - Primary Storage: MongoDB Atlas 'vectors' collection (when MongoDB is configured).
    - Resilient Local Fallback: Local JSON collection ('data/vectors.json') via database manager.
    - Optional: Pinecone index (only if PINECONE_API_KEY is explicitly configured).
    """
    def __init__(self):
        self.pinecone_client = None
        self.pinecone_index = None
        self.is_pinecone = False
        local_store_file = os.path.join(settings.DATA_DIR, "vectors.json")
        self.local_index = LocalVectorIndex(local_store_file)
        self._init_backend()

    def _init_backend(self):
        if settings.PINECONE_API_KEY:
            try:
                from pinecone import Pinecone
                self.pinecone_client = Pinecone(api_key=settings.PINECONE_API_KEY)
                self.pinecone_index = self.pinecone_client.Index(settings.PINECONE_INDEX)
                self.is_pinecone = True
                logger.info(f"Connected to Pinecone index: {settings.PINECONE_INDEX}")
                return
            except Exception as e:
                logger.warning(f"Pinecone connection failed: {e}. Falling back to database vector collection.")
        self.is_pinecone = False
        logger.info("Using MongoDB/database vector storage.")

    async def upsert_vectors(self, vectors: List[Dict[str, Any]]):
        """
        Upsert a list of vector dicts:
        [{ 'id': '...', 'values': [...], 'metadata': {...} }]
        Persists into MongoDB Atlas when configured, or local JSON fallback.
        """
        if not vectors:
            return

        if self.is_pinecone and self.pinecone_index:
            try:
                self.pinecone_index.upsert(vectors=vectors)
                logger.info(f"Upserted {len(vectors)} vectors to Pinecone.")
                return
            except Exception as e:
                logger.error(f"Pinecone upsert failed: {e}. Falling back to database store.")

        col = get_vectors_collection()

        # Delete existing vectors for the documents being updated
        doc_ids = {v.get("metadata", {}).get("documentId") for v in vectors if v.get("metadata", {}).get("documentId")}
        for d_id in doc_ids:
            await col.delete_many({"metadata.documentId": d_id})

        docs_to_insert = []
        for item in vectors:
            docs_to_insert.append({
                "_id": item["id"],
                "id": item["id"],
                "values": item["values"],
                "metadata": item.get("metadata", {})
            })

        if docs_to_insert:
            await col.insert_many(docs_to_insert)
            logger.info(f"Successfully upserted {len(docs_to_insert)} vectors to database collection.")

        # Also maintain local file index for offline development consistency
        try:
            self.local_index.upsert(vectors)
        except Exception:
            pass

    async def query(
        self,
        query_vector: List[float],
        top_k: int = 4,
        filter_dict: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        """
        Query nearest neighbors using cosine similarity.
        Returns list of dicts: [{'id': ..., 'score': float, 'metadata': ...}]
        """
        if self.is_pinecone and self.pinecone_index:
            try:
                pinecone_filter = filter_dict if filter_dict else None
                response = self.pinecone_index.query(
                    vector=query_vector,
                    top_k=top_k,
                    include_metadata=True,
                    filter=pinecone_filter
                )
                matches = []
                for m in response.get("matches", []):
                    matches.append({
                        "id": m.id,
                        "score": round(float(m.score), 4),
                        "metadata": m.metadata or {}
                    })
                return matches
            except Exception as e:
                logger.error(f"Pinecone query failed: {e}. Querying database store.")

        col = get_vectors_collection()
        mongo_query = {}
        if filter_dict:
            for k, v in filter_dict.items():
                mongo_query[f"metadata.{k}"] = v

        cursor = col.find(mongo_query)
        items = await cursor.to_list(length=2000)

        # Fallback to local index if database collection returned empty
        if not items:
            items = list(self.local_index.vectors.values())

        if not items:
            return []

        results = []
        for item in items:
            stored_vec = item.get("values")
            if not stored_vec:
                continue

            metadata = item.get("metadata", {})

            # Filter matching if pulling from local index
            if filter_dict:
                match = True
                for k, v in filter_dict.items():
                    if metadata.get(k) != v:
                        match = False
                        break
                if not match:
                    continue

            # Cosine similarity
            dot_product = sum(a * b for a, b in zip(query_vector, stored_vec))
            score = max(0.0, min(1.0, (dot_product + 1.0) / 2.0 if dot_product < 0 else dot_product))

            results.append({
                "id": item.get("id") or str(item.get("_id")),
                "score": round(score, 4),
                "metadata": metadata
            })

        results.sort(key=lambda x: x["score"], reverse=True)
        return results[:top_k]

    async def delete_by_document_id(self, document_id: str) -> int:
        """Delete all vectors for a specific document."""
        if self.is_pinecone and self.pinecone_index:
            try:
                self.pinecone_index.delete(filter={"documentId": {"$eq": document_id}})
                logger.info(f"Deleted vectors for document {document_id} from Pinecone.")
            except Exception as e:
                logger.error(f"Pinecone delete failed: {e}")

        col = get_vectors_collection()
        res = await col.delete_many({"metadata.documentId": document_id})
        count = getattr(res, "deleted_count", 0)

        try:
            self.local_index.delete_by_document(document_id)
        except Exception:
            pass

        return count

vector_service = VectorService()
