import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('pos_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  res => res.data,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('pos_token');
      window.location.href = '/login';
    }
    return Promise.reject(err.response?.data || err);
  }
);

export const authAPI = {
  login: (d) => api.post('/auth/login', d),
  getMe: () => api.get('/auth/me'),
  changePassword: (d) => api.put('/auth/change-password', d),
};

export const productAPI = {
  getAll: (p) => api.get('/products', { params: p }),
  getOne: (id) => api.get(`/products/${id}`),
  create: (d) => api.post('/products', d),
  update: (id, d) => api.put(`/products/${id}`, d),
  remove: (id) => api.delete(`/products/${id}`),
  byBarcode: (bc) => api.get(`/products/barcode/${bc}`),
};

export const transactionAPI = {
  create: (d) => api.post('/transactions', d),
  getAll: (p) => api.get('/transactions', { params: p }),
  stats: () => api.get('/transactions/dashboard/stats'),
};

export const shiftAPI = {
  open: (d) => api.post('/shifts/open', d),
  close: (d) => api.post('/shifts/close', d),
  active: () => api.get('/shifts/active'),
  myShift: () => api.get('/shifts/my'),
};

export const inventoryAPI = {
  lowStock: (t) => api.get('/inventory/low-stock', { params: { threshold: t } }),
  summary: () => api.get('/inventory/summary'),
  adjust: (d) => api.post('/inventory/adjust', d),
  transfer: (d) => api.post('/inventory/transfer', d),
};

export const promotionAPI = {
  getAll: (p) => api.get('/promotions', { params: p }),
  create: (d) => api.post('/promotions', d),
  toggle: (id) => api.put(`/promotions/${id}/toggle`),
  validate: (d) => api.post('/promotions/validate', d),
};

export const vendorAPI = {
  getAll: () => api.get('/vendors'),
  create: (d) => api.post('/vendors', d),
  update: (id, d) => api.put(`/vendors/${id}`, d),
  getAllPOs: (p) => api.get('/vendors/pos/all', { params: p }),
  createPO: (d) => api.post('/vendors/pos', d),
  receivePO: (id, d) => api.put(`/vendors/pos/${id}/receive`, d),
};

export const staffAPI = {
  getAll: (p) => api.get('/staff', { params: p }),
  create: (d) => api.post('/staff', d),
  update: (id, d) => api.put(`/staff/${id}`, d),
  toggle: (id) => api.put(`/staff/${id}/toggle`),
};

export const ecommerceAPI = {
  getOrders: () => api.get('/ecommerce/orders'),
  updateOrderStatus: (id, d) => api.put(`/ecommerce/orders/${id}/status`, d),
};

export const metaAdsAPI = {
  getAuthUrl:   () => api.get('/meta-ads/auth-url'),
  getStatus:    () => api.get('/meta-ads/status'),
  getAccounts:  () => api.get('/meta-ads/accounts'),
  getCampaigns: (accountId) => api.get('/meta-ads/campaigns', { params: { accountId } }),
  getInsights:  (accountId, datePreset) => api.get('/meta-ads/insights', { params: { accountId, datePreset } }),
  disconnect:   () => api.delete('/meta-ads/disconnect'),
};

export default api;
