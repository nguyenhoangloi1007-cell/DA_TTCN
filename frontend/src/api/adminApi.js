import axiosClient from './axiosClient';

export const adminApi = {
  // ================= DANH MỤC =================
  getCategories: () => axiosClient.get('/admin/categories'),
  createCategory: (data) => axiosClient.post('/admin/categories', data),
  updateCategory: (id, data) => axiosClient.put(`/admin/categories/${id}`, data),
  deleteCategory: (id) => axiosClient.delete(`/admin/categories/${id}`),

  // ================= THƯƠNG HIỆU =================
  getBrands: () => axiosClient.get('/admin/brands'),
  createBrand: (data) => axiosClient.post('/admin/brands', data),
  updateBrand: (id, data) => axiosClient.put(`/admin/brands/${id}`, data),
  deleteBrand: (id) => axiosClient.delete(`/admin/brands/${id}`),

  // ================= SẢN PHẨM =================
  getProducts: (page = 1) => axiosClient.get(`/admin/products?page=${page}`),
  getProductDetail: (id) => axiosClient.get(`/admin/products/${id}`),
  createProduct: (data) => axiosClient.post('/admin/products', data),
  updateProduct: (id, data) => axiosClient.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => axiosClient.delete(`/admin/products/${id}`),
  getDropdownData: () => axiosClient.get('/admin/dropdown-data'),

  // ================= NGƯỜI DÙNG =================
  getUsers: (keyword = '') => axiosClient.get(`/admin/users?keyword=${keyword}`),
  updateUserStatus: (id, status) => axiosClient.put(`/admin/users/${id}/status`, { status }),
  updateUserRole: (id, role) => axiosClient.put(`/admin/users/${id}/role`, { role }),
  updateUserInfo: (id, data) => axiosClient.put(`/admin/users/${id}`, data),

  // ================= ĐƠN HÀNG =================
  getOrders: (params) => axiosClient.get('/admin/orders', { params }),
  getOrderDetail: (id) => axiosClient.get(`/admin/orders/${id}`),
  updateOrderStatus: (id, data) => axiosClient.put(`/admin/orders/${id}/status`, data),
  updateOrderInfo: (id, data) => axiosClient.put(`/admin/orders/${id}/info`, data),

  // ================= ĐÁNH GIÁ (MỚI THÊM) =================
  getReviews: (params) => axiosClient.get('/admin/reviews', { params }),
    updateReviewStatus: (id, status) => axiosClient.put(`/admin/reviews/${id}/status`, { status }),
  deleteReview: (id) => axiosClient.delete(`/admin/reviews/${id}`),

    // DASHBOARD
  getDashboardStats: () => axiosClient.get('/admin/dashboard'),

    // COUPONS
  getCoupons: () => axiosClient.get('/admin/coupons'),
  deleteCoupon: (id) => axiosClient.delete(`/admin/coupons/${id}`),

    // COUPONS
  getCoupons: () => axiosClient.get('/admin/coupons'),
  createCoupon: (data) => axiosClient.post('/admin/coupons', data),
  updateCoupon: (id, data) => axiosClient.put(`/admin/coupons/${id}`, data),
  deleteCoupon: (id) => axiosClient.delete(`/admin/coupons/${id}`),
};