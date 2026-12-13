import pytest
from app.services.conversation_service import conversation_service
from app.models.conversation import ConversationCreate, ConversationUpdate
from app.models.message import MessageCreateRequest

@pytest.mark.asyncio
async def test_conversation_lifecycle():
    user_id = "test_user_flow_1"

    # 1. Create conversation
    create_req = ConversationCreate(title="Test Admission Query")
    conv = await conversation_service.create_conversation(user_id, create_req)
    assert conv.id is not None
    assert conv.title == "Test Admission Query"

    # 2. List conversations
    conv_list = await conversation_service.list_conversations(user_id)
    assert any(c.id == conv.id for c in conv_list)

    # 3. Post a message
    msg_req = MessageCreateRequest(content="What are the admission requirements?", language="English")
    msg_result = await conversation_service.send_message(conv.id, user_id, msg_req)
    assert msg_result["userMessage"].content == "What are the admission requirements?"
    assert msg_result["assistantMessage"].content is not None
    assert len(msg_result["assistantMessage"].sources) > 0

    # 4. Get conversation with messages
    details = await conversation_service.get_conversation(conv.id, user_id)
    assert len(details["messages"]) == 2

    # 5. Update title
    updated = await conversation_service.update_conversation(conv.id, user_id, ConversationUpdate(title="Admissions 2026"))
    assert updated.title == "Admissions 2026"

    # 6. Delete conversation
    del_res = await conversation_service.delete_conversation(conv.id, user_id)
    assert del_res["message"] == "Conversation deleted successfully."
