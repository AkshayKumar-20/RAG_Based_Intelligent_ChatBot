import { create } from 'zustand';
import { authService } from '../services/authService';

export const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('campusai_user') || 'null'),
  token: localStorage.getItem('campusai_token') || null,
  isAuthenticated: !!localStorage.getItem('campusai_token'),
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authService.login({ email, password });
      localStorage.setItem('campusai_token', data.access_token);
      localStorage.setItem('campusai_user', JSON.stringify(data.user));
      set({
        token: data.access_token,
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      return { success: true, user: data.user };
    } catch (err) {
      const msg = err.response?.data?.detail || 'Invalid email or password';
      set({ isLoading: false, error: msg });
      return { success: false, error: msg };
    }
  },

  register: async (name, email, password, role = 'student') => {
    set({ isLoading: true, error: null });
    try {
      const data = await authService.register({ name, email, password, role });
      localStorage.setItem('campusai_token', data.access_token);
      localStorage.setItem('campusai_user', JSON.stringify(data.user));
      set({
        token: data.access_token,
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      return { success: true, user: data.user };
    } catch (err) {
      const msg = err.response?.data?.detail || 'Registration failed. Please try again.';
      set({ isLoading: false, error: msg });
      return { success: false, error: msg };
    }
  },

  logout: async () => {
    await authService.logout();
    localStorage.removeItem('campusai_token');
    localStorage.removeItem('campusai_user');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null,
    });
  },

  updateProfile: async (data) => {
    try {
      const updatedUser = await authService.updateProfile(data);
      localStorage.setItem('campusai_user', JSON.stringify(updatedUser));
      set({ user: updatedUser });
      return { success: true, user: updatedUser };
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to update profile.';
      return { success: false, error: msg };
    }
  },

  checkAuth: async () => {
    const token = localStorage.getItem('campusai_token');
    if (!token) {
      set({ isAuthenticated: false, user: null });
      return;
    }
    try {
      const user = await authService.getMe();
      localStorage.setItem('campusai_user', JSON.stringify(user));
      set({ user, isAuthenticated: true });
    } catch (err) {
      localStorage.removeItem('campusai_token');
      localStorage.removeItem('campusai_user');
      set({ user: null, token: null, isAuthenticated: false });
    }
  }
}));
