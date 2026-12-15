import axiosClient from './axiosClient';

export const getHomeData = () => {
  return axiosClient.get('/home');
  
};
export const getProductDetail = (slug) => {
  return axiosClient.get(`/products/${slug}`);
};
export const getShopProducts = (params) => {
  return axiosClient.get('/shop/products', { params });
};

export const getShopFilters = () => {
  return axiosClient.get('/shop/filters');
};

export const getProfile = () => axiosClient.get('/profile');
export const updateProfileInfo = (data) => axiosClient.put('/profile/info', data);
export const updateProfilePassword = (data) => axiosClient.put('/profile/password', data);

export const getMyOrders = (page = 1) => axiosClient.get(`/my-orders?page=${page}`);
export const getMyOrderDetail = (id) => axiosClient.get(`/my-orders/${id}`);
export const cancelMyOrder = (id) => axiosClient.post(`/my-orders/${id}/cancel`);

export const getProductReviews = (slug) => axiosClient.get(`/products/${slug}/reviews`);
export const submitReview = (slug, data) => axiosClient.post(`/products/${slug}/reviews`, data);

export const createMomoLink = (order_id) => axiosClient.post('/payment/momo/create', { order_id });
export const createSepayQR = (order_id) => axiosClient.post('/payment/sepay/create', { order_id });

export const getActiveCoupons = () => axiosClient.get('/coupons/active');


export const updateProfileAvatar = (file) => {
  const formData = new FormData();
  formData.append('avatar', file);
  
  return axiosClient.post('/profile/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data', // Ghi đè header
    },
  });
};