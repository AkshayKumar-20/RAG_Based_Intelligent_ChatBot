import api from './api';

export const documentService = {
  async getDocuments(params = {}) {
    const res = await api.get('/documents', { params });
    return res.data;
  },

  async uploadDocument(formData) {
    const res = await api.post('/documents', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  async getDocument(id) {
    const res = await api.get(`/documents/${id}`);
    return res.data;
  },

  async updateDocument(id, data) {
    const res = await api.put(`/documents/${id}`, data);
    return res.data;
  },

  async reprocessDocument(id) {
    const res = await api.post(`/documents/${id}/process`);
    return res.data;
  },

  async deleteDocument(id) {
    const res = await api.delete(`/documents/${id}`);
    return res.data;
  },

  async queryDocument(documentId, question, language = 'English') {
    const res = await api.post(`/rag/document/${documentId}/query`, {
      question,
      language
    });
    return res.data;
  }
};
