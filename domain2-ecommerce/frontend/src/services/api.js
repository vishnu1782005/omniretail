import axios from 'axios';
const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('ecom_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  cfg.headers['x-session-id'] = localStorage.getItem('session_id') || (() => { const id = 'sess-'+Date.now(); localStorage.setItem('session_id', id); return id; })();
  return cfg;
});
api.interceptors.response.use(r => r.data, err => Promise.reject(err.response?.data || err));

export const customerAPI = {
  register: (d) => api.post('/customers/register', d),
  login: (d) => api.post('/customers/login', d),
  getMe: () => api.get('/customers/me'),
  updateProfile: (d) => api.put('/customers/me', d),
  addAddress: (d) => api.post('/customers/address', d),
  removeAddress: (id) => api.delete(`/customers/address/${id}`),
  toggleWishlist: (pid) => api.post(`/customers/wishlist/${pid}`),
};
export const productAPI = {
  getAll: (p) => api.get('/products', { params: p }),
  getOne: (slug) => api.get(`/products/${slug}`),
  getFeatured: () => api.get('/products/featured'),
  getCategories: () => api.get('/products/categories'),
  addReview: (id, d) => api.post(`/products/${id}/reviews`, d),
};
export const cartAPI = {
  get: () => api.get('/cart'),
  add: (d) => api.post('/cart/items', d),
  update: (d) => api.put('/cart/items', d),
  remove: (sku) => api.delete(`/cart/items/${sku}`),
  clear: () => api.delete('/cart'),
};
export const orderAPI = {
  place: (d) => api.post('/orders', d),
  getAll: (p) => api.get('/orders', { params: p }),
  getOne: (id) => api.get(`/orders/${id}`),
  cancel: (id) => api.post(`/orders/${id}/cancel`),
  requestReturn: (id) => api.post(`/orders/${id}/return`),
};
export const promotionAPI = {
  validate: (d) => api.post('/promotions/validate', d),
};
export default api;
