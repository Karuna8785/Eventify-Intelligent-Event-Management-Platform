import { apiRequest } from './apiClient.js';

export const authApi = {
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
  me: () => apiRequest('/auth/me'),
  updateProfile: (payload) => apiRequest('/auth/me', { method: 'PUT', body: payload }),
  changePassword: (payload) => apiRequest('/auth/change-password', { method: 'POST', body: payload }),
};
