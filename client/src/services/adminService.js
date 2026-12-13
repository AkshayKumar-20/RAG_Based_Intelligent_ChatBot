import api from './api';

export const adminService = {
  async getDashboard() {
    const res = await api.get('/admin/dashboard');
    return res.data;
  },

  async getAnalytics() {
    const res = await api.get('/admin/analytics');
    return res.data;
  },

  async getUnanswered() {
    const res = await api.get('/admin/unanswered');
    return res.data;
  },

  async getFeedback() {
    const res = await api.get('/feedback');
    return res.data;
  },

  async getSystemStatus() {
    const res = await api.get('/rag/status');
    return res.data;
  }
};
