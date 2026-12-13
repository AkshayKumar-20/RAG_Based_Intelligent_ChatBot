import { create } from 'zustand';
import { chatService } from '../services/chatService';
import { useLanguageStore } from '../i18n';

// Language code to backend title case mapping
const LANGUAGE_CODE_MAP = {
  en: 'English',
  hi: 'Hindi',
  te: 'Telugu',
  English: 'English',
  Hindi: 'Hindi',
  Telugu: 'Telugu'
};

const deduplicateMessages = (messages) => {
  const seen = new Set();
  return messages.filter((m) => {
    const key = m.id || `${m.role}-${m.content.slice(0, 40)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export const useChatStore = create((set, get) => ({
  conversations: [],
  currentConversationId: null,
  messages: [],
  draftMessage: '',
  isLoadingConversations: false,
  isSendingMessage: false,
  selectedLanguage: 'English',
  documentFilter: null, // { id, name } or null
  error: null,

  setLanguage: (lang) => {
    const normalized = LANGUAGE_CODE_MAP[lang] || 'English';
    useLanguageStore.getState().setLanguage(lang);
    set({ selectedLanguage: normalized });
  },

  setDraftMessage: (text) => set({ draftMessage: text }),

  setDocumentFilter: (doc) => set({ documentFilter: doc }),

  fetchConversations: async () => {
    set({ isLoadingConversations: true });
    try {
      const convs = await chatService.getConversations();
      set({ conversations: convs, isLoadingConversations: false });
    } catch (err) {
      set({ isLoadingConversations: false });
    }
  },

  selectConversation: async (id) => {
    if (!id) {
      set({ currentConversationId: null, messages: [], draftMessage: '' });
      return;
    }
    set({ currentConversationId: id, messages: [], draftMessage: '' });
    try {
      const data = await chatService.getConversation(id);
      set({ messages: deduplicateMessages(data.messages || []) });
    } catch (err) {
      console.error('Failed to load conversation messages:', err);
    }
  },

  createNewConversation: async () => {
    try {
      const newConv = await chatService.createConversation('New Conversation');
      set((state) => ({
        conversations: [newConv, ...state.conversations.filter(c => c.id !== newConv.id)],
        currentConversationId: newConv.id,
        messages: [],
        draftMessage: ''
      }));
      return newConv.id;
    } catch (err) {
      console.error('Failed to create conversation:', err);
      return null;
    }
  },

  clearMessages: () => {
    set({ messages: [], draftMessage: '' });
  },

  regenerateLastMessage: async () => {
    const { messages, isSendingMessage } = get();
    if (isSendingMessage || messages.length === 0) return;

    // Find last user message
    const userMessages = messages.filter((m) => m.role === 'user');
    if (userMessages.length === 0) return;

    const lastUserMessage = userMessages[userMessages.length - 1];

    // Remove trailing assistant message if present
    set((state) => {
      const lastIdx = state.messages.length - 1;
      if (lastIdx >= 0 && state.messages[lastIdx].role === 'assistant') {
        return { messages: state.messages.slice(0, lastIdx) };
      }
      return state;
    });

    // Re-send user message content
    await get().sendMessage(lastUserMessage.content);
  },

  sendMessage: async (content) => {
    const { currentConversationId, documentFilter } = get();
    const storeLangCode = useLanguageStore.getState().language || 'en';
    const currentLang = LANGUAGE_CODE_MAP[storeLangCode] || 'English';
    if (!content.trim()) return;

    let convId = currentConversationId;
    if (!convId) {
      // Auto-create conversation
      const newConv = await chatService.createConversation('New Conversation');
      convId = newConv.id;
      set((state) => ({
        conversations: [newConv, ...state.conversations.filter(c => c.id !== newConv.id)],
        currentConversationId: convId,
      }));
    }

    // Optimistic user message
    const tempUserMsg = {
      id: `temp-${Date.now()}`,
      conversationId: convId,
      role: 'user',
      content: content.trim(),
      sources: [],
      language: currentLang,
      createdAt: new Date().toISOString()
    };

    set((state) => ({
      messages: deduplicateMessages([...state.messages, tempUserMsg]),
      isSendingMessage: true,
      draftMessage: '',
      error: null
    }));

    try {
      const result = await chatService.sendMessage(
        convId,
        content.trim(),
        currentLang,
        documentFilter ? documentFilter.id : null
      );

      // Replace optimistic message with actual, and append assistant message
      set((state) => {
        const filtered = state.messages.filter((m) => m.id !== tempUserMsg.id);
        const combined = [...filtered, result.userMessage, result.assistantMessage];
        return {
          messages: deduplicateMessages(combined),
          isSendingMessage: false
        };
      });

      // Refresh conversations list to update title & timestamp
      get().fetchConversations();
    } catch (err) {
      console.error('Failed to send message:', err);
      set({
        isSendingMessage: false,
        error: 'Failed to generate answer. Please try again.'
      });
    }
  },

  updateConversationTitle: async (id, title) => {
    try {
      await chatService.updateConversation(id, title);
      set((state) => ({
        conversations: state.conversations.map((c) =>
          c.id === id ? { ...c, title } : c
        )
      }));
    } catch (err) {
      console.error('Failed to rename conversation:', err);
    }
  },

  deleteConversation: async (id) => {
    try {
      await chatService.deleteConversation(id);
      set((state) => {
        const remaining = state.conversations.filter((c) => c.id !== id);
        const nextId = state.currentConversationId === id ? (remaining[0]?.id || null) : state.currentConversationId;
        return {
          conversations: remaining,
          currentConversationId: nextId,
          messages: state.currentConversationId === id ? [] : state.messages
        };
      });
    } catch (err) {
      console.error('Failed to delete conversation:', err);
    }
  }
}));
