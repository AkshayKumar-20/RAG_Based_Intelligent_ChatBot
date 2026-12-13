from typing import List, Dict, Any
from app.services.conversation_service import conversation_service
from app.models.conversation import ConversationResponse, ConversationCreate, ConversationUpdate
from app.models.message import MessageCreateRequest, MessageResponse

class ConversationController:
    async def list_conversations(self, current_user: dict) -> List[ConversationResponse]:
        return await conversation_service.list_conversations(current_user["id"])

    async def create_conversation(self, current_user: dict, req: ConversationCreate) -> ConversationResponse:
        return await conversation_service.create_conversation(current_user["id"], req)

    async def get_conversation(self, conversation_id: str, current_user: dict) -> Dict[str, Any]:
        return await conversation_service.get_conversation(conversation_id, current_user["id"])

    async def update_conversation(self, conversation_id: str, current_user: dict, req: ConversationUpdate) -> ConversationResponse:
        return await conversation_service.update_conversation(conversation_id, current_user["id"], req)

    async def delete_conversation(self, conversation_id: str, current_user: dict) -> Dict[str, str]:
        return await conversation_service.delete_conversation(conversation_id, current_user["id"])

    async def send_message(self, conversation_id: str, current_user: dict, req: MessageCreateRequest) -> Dict[str, Any]:
        return await conversation_service.send_message(conversation_id, current_user["id"], req)

conversation_controller = ConversationController()
