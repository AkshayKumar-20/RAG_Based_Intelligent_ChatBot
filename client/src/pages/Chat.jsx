import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ChatWindow from '../components/Chat/ChatWindow';
import { useChatStore } from '../store/chatStore';

export default function Chat() {
  const { fetchConversations, currentConversationId, selectConversation } = useChatStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchConversations();
  }, []);

  const handleSelectConversation = (id) => {
    selectConversation(id);
    navigate(`/chat/${id}`);
  };

  return (
    <ChatWindow
      conversationId={currentConversationId}
      onSelectConversation={handleSelectConversation}
    />
  );
}
