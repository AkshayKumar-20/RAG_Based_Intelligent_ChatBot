from app.routes.auth import router as auth_router
from app.routes.conversations import router as conversations_router
from app.routes.rag import router as rag_router
from app.routes.documents import router as documents_router
from app.routes.admin import router as admin_router
from app.routes.feedback import router as feedback_router

__all__ = [
    "auth_router",
    "conversations_router",
    "rag_router",
    "documents_router",
    "admin_router",
    "feedback_router"
]
