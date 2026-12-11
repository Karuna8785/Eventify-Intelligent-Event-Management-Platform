import { apiRequest } from './apiClient.js';

export const notificationApi = {
  list: (unreadOnly = false) => apiRequest(`/notifications?unreadOnly=${unreadOnly}`),
  markRead: (id) => apiRequest(`/notifications/${id}/read`, { method: 'POST' }),
  markAllRead: () => apiRequest('/notifications/read-all', { method: 'POST' }),
  listAnnouncements: (eventId = '') =>
    apiRequest(`/notifications/announcements${eventId ? `?eventId=${encodeURIComponent(eventId)}` : ''}`),
  sendAnnouncement: (payload) =>
    apiRequest('/notifications/announcements', { method: 'POST', body: payload }),
  sendReminders: (eventId) =>
    apiRequest('/notifications/reminders', { method: 'POST', body: { eventId } }),
};
