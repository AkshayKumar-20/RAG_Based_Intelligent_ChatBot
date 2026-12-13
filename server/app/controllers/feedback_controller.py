from typing import List
from app.services.analytics_service import analytics_service
from app.models.feedback import FeedbackCreateRequest, FeedbackResponse

class FeedbackController:
    async def submit_feedback(self, current_user: dict, req: FeedbackCreateRequest) -> FeedbackResponse:
        return await analytics_service.submit_feedback(
            user_id=current_user["id"],
            user_email=current_user.get("email", ""),
            req=req
        )

    async def get_feedback(self) -> List[FeedbackResponse]:
        return await analytics_service.get_feedback_list()

feedback_controller = FeedbackController()
