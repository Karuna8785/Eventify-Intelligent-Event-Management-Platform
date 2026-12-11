import { apiRequest, buildDownloadUrl } from './apiClient.js';

export const analyticsApi = {
  dashboard: () => apiRequest('/analytics/dashboard'),
  exportCsvUrl: () => buildDownloadUrl('/analytics/export/csv'),
  exportJsonUrl: () => buildDownloadUrl('/analytics/export/json'),
};
