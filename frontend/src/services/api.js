import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL
});

// Attach JWT token to every outgoing request if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-logout on 401 (expired/invalid token)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ---- Auth ----
export const registerUser = (payload) => api.post('/auth/register', payload);
export const loginUser = (payload) => api.post('/auth/login', payload);
export const getProfile = () => api.get('/auth/me');

// ---- URLs ----
export const shortenUrl = (payload) => api.post('/urls/shorten', payload);
export const getMyUrls = (page = 1, limit = 10) => api.get(`/urls?page=${page}&limit=${limit}`);
export const getUrlAnalytics = (id) => api.get(`/urls/${id}/analytics`);
export const updateUrl = (id, payload) => api.put(`/urls/${id}`, payload);
export const deleteUrl = (id) => api.delete(`/urls/${id}`);

export default api;
