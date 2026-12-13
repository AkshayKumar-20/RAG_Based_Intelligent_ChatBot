import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ChatWindow from '../components/Chat/ChatWindow';
import { useChatStore } from '../store/chatStore';

export default function Conversation() {
  const { id } = useParams();
  const { selectConversation, fetchConversations } = useChatStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchConversations();
    if (id) {
      selectConversation(id);
    }
  }, [id]);

  const handleSelectConversation = (newId) => {
    selectConversation(newId);
    navigate(`/chat/${newId}`);
  };

  return (
    <ChatWindow
      conversationId={id}
      onSelectConversation={handleSelectConversation}
    />
  );
}
