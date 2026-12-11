import { apiRequest } from './apiClient.js';

export const eventApi = {
  list: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.set(key, String(value));
      }
    });
    const qs = searchParams.toString();
    return apiRequest(`/events${qs ? `?${qs}` : ''}`);
  },
  getById: (id) => apiRequest(`/events/${id}`),
  create: (payload) => apiRequest('/events', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/events/${id}`, { method: 'PUT', body: payload }),
  cancel: (id, reason) => apiRequest(`/events/${id}/cancel`, { method: 'POST', body: { reason } }),
  remove: (id) => apiRequest(`/events/${id}`, { method: 'DELETE' }),
};
