import { apiRequest } from './apiClient.js';

export const adminApi = {
  listUsers: () => apiRequest('/admin/users'),
  updateUser: (id, payload) => apiRequest(`/admin/users/${id}`, { method: 'PATCH', body: payload }),
  overview: () => apiRequest('/admin/overview'),
};
