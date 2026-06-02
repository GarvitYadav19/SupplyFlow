import axios from 'axios';

/**
 * Ensures API base URL always ends with /api.
 * Axios: paths starting with "/" ignore baseURL path — use relative paths only.
 */
export function resolveApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api').trim();
  const normalized = raw.replace(/\/+$/, '');
  return normalized.endsWith('/api') ? normalized : `${normalized}/api`;
}

const API_BASE_URL = resolveApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const productsApi = {
  getAll: (search = '', category = '') =>
    api.get(`products?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`),
  getById: (id) => api.get(`products/${id}`),
  create: (data) => api.post('products', data),
  update: (id, data) => api.put(`products/${id}`, data),
  delete: (id) => api.delete(`products/${id}`),
};

export const customersApi = {
  getAll: (search = '') => api.get(`customers?search=${encodeURIComponent(search)}`),
  getById: (id) => api.get(`customers/${id}`),
  create: (data) => api.post('customers', data),
  delete: (id) => api.delete(`customers/${id}`),
};

export const ordersApi = {
  getAll: () => api.get('orders'),
  getById: (id) => api.get(`orders/${id}`),
  create: (data) => api.post('orders', data),
  delete: (id) => api.delete(`orders/${id}`),
};

export const analyticsApi = {
  getDashboardStats: () => api.get('analytics'),
  seedDatabase: () => api.post('seed'),
};

export { API_BASE_URL };
export default api;
