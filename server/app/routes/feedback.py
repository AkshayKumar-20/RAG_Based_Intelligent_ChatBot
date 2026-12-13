from fastapi import APIRouter, Depends
from typing import List
from app.controllers.feedback_controller import feedback_controller
from app.models.feedback import FeedbackCreateRequest, FeedbackResponse
from app.middleware.auth import get_current_user
from app.middleware.admin import require_admin

router = APIRouter(prefix="/feedback", tags=["Feedback"])

@router.post("", response_model=FeedbackResponse)
async def submit_feedback(
    req: FeedbackCreateRequest,
    current_user: dict = Depends(get_current_user)
):
    return await feedback_controller.submit_feedback(current_user, req)

@router.get("", response_model=List[FeedbackResponse])
async def get_feedback(admin_user: dict = Depends(require_admin)):
    return await feedback_controller.get_feedback()
