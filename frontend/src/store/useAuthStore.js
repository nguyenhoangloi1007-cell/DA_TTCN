import { create } from 'zustand';
import axiosClient from '../api/axiosClient';

export const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  isLoading: false,

  // Đăng nhập
  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const res = await axiosClient.post('/auth/login', { email, password });
      const { user, token } = res.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, token, isLoading: false });
      return { success: true, user };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, message: error.message };
    }
  },

  // Đăng ký
  register: async (data) => {
    set({ isLoading: true });
    try {
      const res = await axiosClient.post('/auth/register', data);
      const { user, token } = res.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      set({ user, token, isLoading: false });
      return { success: true, user };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, message: error.message, errors: error.errors };
    }
  },

  // Đăng xuất
  logout: async () => {
    try {
      await axiosClient.post('/auth/logout');
    } catch (e) {
      console.log(e);
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ user: null, token: null });
  },

  // Cập nhật thông tin User (Dùng khi đổi Avatar, đổi Tên...)
  updateUser: (newData) => {
    set((state) => {
      const updatedUser = { ...state.user, ...newData };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      return { user: updatedUser };
    });
  },
}));