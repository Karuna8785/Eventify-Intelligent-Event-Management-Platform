import { apiRequest } from './apiClient.js';

export const checkinApi = {
  validate: (payload) => apiRequest('/checkin/validate', { method: 'POST', body: payload }),
  logs: (eventId = 'all') => apiRequest(`/checkin/logs?eventId=${encodeURIComponent(eventId)}`),
};
