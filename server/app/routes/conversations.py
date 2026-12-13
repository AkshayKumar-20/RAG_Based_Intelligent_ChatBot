from fastapi import APIRouter, Depends
from typing import List, Dict, Any
from app.controllers.conversation_controller import conversation_controller
from app.models.conversation import ConversationResponse, ConversationCreate, ConversationUpdate
from app.models.message import MessageCreateRequest, MessageResponse
from app.middleware.auth import get_current_user

router = APIRouter(prefix="/conversations", tags=["Conversations"])

@router.get("", response_model=List[ConversationResponse])
async def list_conversations(current_user: dict = Depends(get_current_user)):
    return await conversation_controller.list_conversations(current_user)

@router.post("", response_model=ConversationResponse)
async def create_conversation(
    req: ConversationCreate = ConversationCreate(),
    current_user: dict = Depends(get_current_user)
):
    return await conversation_controller.create_conversation(current_user, req)

@router.get("/{conversation_id}")
async def get_conversation(
    conversation_id: str,
    current_user: dict = Depends(get_current_user)
):
    return await conversation_controller.get_conversation(conversation_id, current_user)

@router.put("/{conversation_id}", response_model=ConversationResponse)
async def update_conversation(
    conversation_id: str,
    req: ConversationUpdate,
    current_user: dict = Depends(get_current_user)
):
    return await conversation_controller.update_conversation(conversation_id, current_user, req)

@router.delete("/{conversation_id}")
async def delete_conversation(
    conversation_id: str,
    current_user: dict = Depends(get_current_user)
):
    return await conversation_controller.delete_conversation(conversation_id, current_user)

@router.post("/{conversation_id}/messages")
async def send_message(
    conversation_id: str,
    req: MessageCreateRequest,
    current_user: dict = Depends(get_current_user)
):
    return await conversation_controller.send_message(conversation_id, current_user, req)
