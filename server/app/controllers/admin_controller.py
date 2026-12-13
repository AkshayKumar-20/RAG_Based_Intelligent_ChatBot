from typing import Dict, Any, List
from app.services.analytics_service import analytics_service
from app.models.analytics import AdminDashboardStats

class AdminController:
    async def get_dashboard(self) -> AdminDashboardStats:
        return await analytics_service.get_dashboard_stats()

    async def get_analytics(self) -> Dict[str, Any]:
        stats = await analytics_service.get_dashboard_stats()
        return stats.model_dump()

    async def get_unanswered(self) -> List[Dict[str, Any]]:
        return await analytics_service.get_unanswered_questions(20)

admin_controller = AdminController()
