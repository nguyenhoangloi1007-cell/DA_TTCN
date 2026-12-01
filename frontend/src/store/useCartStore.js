import { create } from 'zustand';
import axiosClient from '../api/axiosClient';
import { useAuthStore } from './useAuthStore';

export const useCartStore = create((set, get) => ({
  items: [],
  total: 0,
  totalItems: 0,
  loading: false,

  fetchCart: async () => {
    const token = localStorage.getItem('token');
    if (!token) return; // Chưa đăng nhập thì không load

    try {
      set({ loading: true });
      const res = await axiosClient.get('/cart');
      set({ 
        items: res.data.items, 
        total: res.data.total, 
        totalItems: res.data.total_items,
        loading: false 
      });
    } catch (error) {
      set({ loading: false });
      console.error("Lỗi lấy giỏ hàng", error);
    }
  },

  addToCart: async (variant_id, quantity) => {
    try {
      await axiosClient.post('/cart/add', { variant_id, quantity });
      get().fetchCart(); // Tải lại giỏ
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  },

  updateQuantity: async (id, quantity) => {
    try {
      await axiosClient.put(`/cart/update/${id}`, { quantity });
      get().fetchCart();
    } catch (error) {
      alert(error.message);
    }
  },

  removeItem: async (id) => {
    try {
      await axiosClient.delete(`/cart/remove/${id}`);
      get().fetchCart();
    } catch (error) {
      alert(error.message);
    }
  },

  clearCart: () => set({ items: [], total: 0, totalItems: 0 })
}));