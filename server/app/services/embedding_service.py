from typing import List
from app.rag.embedding_generator import generate_embedding, generate_query_embedding, generate_embeddings_batch

class EmbeddingService:
    def embed_text(self, text: str) -> List[float]:
        return generate_embedding(text)

    def embed_query(self, query: str) -> List[float]:
        return generate_query_embedding(query)

    def embed_batch(self, texts: List[str]) -> List[List[float]]:
        return generate_embeddings_batch(texts)

embedding_service = EmbeddingService()
