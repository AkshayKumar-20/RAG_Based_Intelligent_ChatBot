from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging

from app.config.settings import settings
from app.config.database import db_manager
from app.services.auth_service import auth_service
from app.services.document_service import document_service
from app.routes.auth import router as auth_router
from app.routes.conversations import router as conversations_router
from app.routes.rag import router as rag_router
from app.routes.documents import router as documents_router
from app.routes.admin import router as admin_router
from app.routes.feedback import router as feedback_router
from app.middleware.error_handler import global_exception_handler

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("campusai")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Initializing CampusAI backend...")
    await db_manager.connect()
    await auth_service.ensure_default_accounts()
    try:
        await document_service.ensure_sample_documents()
    except Exception as e:
        logger.error(f"Error ensuring sample documents on startup: {e}")
    logger.info("CampusAI backend successfully initialized.")
    yield
    # Shutdown
    logger.info("Shutting down CampusAI backend...")
    await db_manager.close()

app = FastAPI(
    title="CampusAI — RAG-Based College Chatbot API",
    description="Official REST API for CampusAI intelligent college document retrieval and student assistant.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS + [settings.FRONTEND_URL, "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Exception Handler
app.add_exception_handler(Exception, global_exception_handler)

# Health endpoint
@app.get("/api/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "service": "CampusAI Backend",
        "version": "1.0.0",
        "database": "mongodb" if db_manager.is_motor else "local_resilient_store",
        "environment": settings.ENVIRONMENT
    }

# Include Routers
app.include_router(auth_router, prefix="/api")
app.include_router(conversations_router, prefix="/api")
app.include_router(rag_router, prefix="/api")
app.include_router(documents_router, prefix="/api")
app.include_router(admin_router, prefix="/api")
app.include_router(feedback_router, prefix="/api")

@app.get("/", tags=["Root"])
async def root():
    return {
        "name": "CampusAI RAG API",
        "status": "online",
        "docs": "/docs",
        "health": "/api/health"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
