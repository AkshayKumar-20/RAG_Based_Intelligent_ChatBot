import api from './api';

export const chatService = {
  async getConversations() {
    const res = await api.get('/conversations');
    return res.data;
  },

  async createConversation(title = 'New Conversation') {
    const res = await api.post('/conversations', { title });
    return res.data;
  },

  async getConversation(id) {
    const res = await api.get(`/conversations/${id}`);
    return res.data;
  },

  async updateConversation(id, title) {
    const res = await api.put(`/conversations/${id}`, { title });
    return res.data;
  },

  async deleteConversation(id) {
    const res = await api.delete(`/conversations/${id}`);
    return res.data;
  },

  async sendMessage(conversationId, content, language = 'English', documentId = null) {
    const res = await api.post(`/conversations/${conversationId}/messages`, {
      content,
      language,
      documentId
    });
    return res.data;
  },

  async submitFeedback(conversationId, messageId, rating, comment = null) {
    const res = await api.post('/feedback', {
      conversationId,
      messageId,
      rating,
      comment
    });
    return res.data;
  }
};
