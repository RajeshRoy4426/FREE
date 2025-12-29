import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('idToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  verifyLogin: (idToken) => api.post('/auth/verify', { idToken }),
  signup: (data) => api.post('/auth/signup', data),
};

export const dataService = {
  getProducts: () => api.get('/products'),
  createProduct: (data) => api.post('/products/', data),
  updateProduct: (id, data) => {
    console.log(`Making PUT request to: /products/${id}`);
    return api.put(`/products/${id}`, data);
  },
  deleteProduct: (id) => api.delete(`/products/${id}`),
  getOrders: () => api.get('/orders'),
  getUsers: () => api.get('/users'),
};

export default api;
