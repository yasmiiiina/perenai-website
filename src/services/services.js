import apiClient from './client';

export const authService = {
  login: (credentials) => apiClient.post('/login', credentials),
  register: (userData) => apiClient.post('/register', userData),
  me: () => apiClient.get('/users/me'),
};

export const scanService = {
  saveScan: (scanData) => apiClient.post('/scans/save', scanData),
  getHistory: () => apiClient.get('/scans/history'),
};

export const paymentService = {
  createCheckoutSession: (data) => apiClient.post('/payments/checkout', data),
  mockWebhook: (data) => apiClient.post('/payments/webhook', data),
};
