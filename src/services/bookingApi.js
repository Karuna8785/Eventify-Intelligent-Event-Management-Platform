import { apiRequest, buildDownloadUrl } from './apiClient.js';

export const bookingApi = {
  myBookings: () => apiRequest('/bookings/my'),
  getById: (id) => apiRequest(`/bookings/${id}`),
  create: (payload) => apiRequest('/bookings', { method: 'POST', body: payload }),
  cancel: (id, reason) => apiRequest(`/bookings/${id}/cancel`, { method: 'POST', body: { reason } }),
  listAttendees: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') searchParams.set(k, String(v));
    });
    const qs = searchParams.toString();
    return apiRequest(`/bookings/attendees${qs ? `?${qs}` : ''}`);
  },
  getTicketPassDownloadUrl: (id) => buildDownloadUrl(`/bookings/${id}/ticket-pass`),
};
