import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const stored = localStorage.getItem('ma-cake-auth');
    if (stored) {
      const { state } = JSON.parse(stored);
      if (state?.token) {
        config.headers.Authorization = `Bearer ${state.token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ma-cake-auth');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getOne: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
  toggle: (id) => api.patch(`/products/${id}/toggle`),
};

export const orderAPI = {
  place: (data) => api.post('/orders', data),
  getMyOrders: (params) => api.get('/orders/my', { params }),
  getBranchOrders: (params) => api.get('/orders/branch', { params }),
  updateStatus: (id, data) => api.patch(`/orders/${id}/status`, data),
  cancel: (id, data) => api.patch(`/orders/${id}/cancel`, data),
};

export const branchAPI = {
  getAll: (params) => api.get('/branches', { params }),
  getOne: (id) => api.get(`/branches/${id}`),
  create: (data) => api.post('/branches', data),
  update: (id, data) => api.put(`/branches/${id}`, data),
  toggle: (id) => api.patch(`/branches/${id}/toggle`),
  getStats: (id) => api.get(`/branches/${id}/stats`),
};

export const inventoryAPI = {
  getAll: (params) => api.get('/inventory', { params }),
  create: (data) => api.post('/inventory', data),
  update: (id, data) => api.put(`/inventory/${id}`, data),
  restock: (id, quantity) => api.patch(`/inventory/${id}/restock`, { quantity }),
  delete: (id) => api.delete(`/inventory/${id}`),
};

export const aiAPI = {
  chat: (data) => api.post('/ai/chat', data),
  inventoryAlerts: (branchId) => api.get(`/ai/inventory-alerts/${branchId}`),
  analytics: (branchId, days) => api.get(`/ai/analytics/${branchId}`, { params: { days } }),
  generateDescription: (data) => api.post('/ai/generate-description', data),
};

export const branchIntelligenceAPI = {
  getSummaryCards: (params) => api.get('/branch-intelligence/summary-cards', { params }),
  getBranchAnalytics: (branchId, params) => api.get(`/branch-intelligence/${branchId}/analytics`, { params }),
  getBranchCharts: (branchId, params) => api.get(`/branch-intelligence/${branchId}/charts`, { params }),
  getFilteredAnalytics: (branchId, params) => api.get(`/branch-intelligence/${branchId}/filtered`, { params }),
  getAIInsights: (branchId, params) => api.get(`/branch-intelligence/${branchId}/ai-insights`, { params }),
  exportPdf: (branchId, params) => api.get(`/branch-intelligence/${branchId}/export/pdf`, { params, responseType: 'blob' }),
  exportExcel: (branchId, params) => api.get(`/branch-intelligence/${branchId}/export/excel`, { params, responseType: 'blob' }),
};

export const categoryAPI = {
  getAll: () => api.get('/categories'),
};

export default api;
