from fastapi import APIRouter, Depends
from typing import Dict, Any, List
from app.controllers.admin_controller import admin_controller
from app.models.analytics import AdminDashboardStats
from app.middleware.admin import require_admin

router = APIRouter(prefix="/admin", tags=["Admin Dashboard & Analytics"])

@router.get("/dashboard", response_model=AdminDashboardStats)
async def get_dashboard(admin_user: dict = Depends(require_admin)):
    return await admin_controller.get_dashboard()

@router.get("/analytics")
async def get_analytics(admin_user: dict = Depends(require_admin)):
    return await admin_controller.get_analytics()

@router.get("/unanswered")
async def get_unanswered(admin_user: dict = Depends(require_admin)):
    return await admin_controller.get_unanswered()
