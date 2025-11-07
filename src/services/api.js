import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Email API
export const emailApi = {
  getEmails: (params) => api.get('/emails', { params }),

  getEmailById: (id) => api.get(`/emails/${id}`),
  
  updateEmail: (id, data) => api.patch(`/emails/${id}`, data),
  
  deleteEmail: (id) => api.delete(`/emails/${id}`),

  searchEmails: (query) => api.get(`/emails/search?q=${query}`),
};

// Account API
export const accountApi = {
  getAccounts: () => api.get('/accounts'),
  
  createAccount: (data) => api.post('/accounts', data),
  
  updateAccount: (id, data) => api.patch(`/accounts/${id}`, data),
  
  deleteAccount: (id) => api.delete(`/accounts/${id}`),
  
  testConnection: (id) => api.post(`/accounts/${id}/test`),
};

// Sync API
export const syncApi = {
  getSyncStatus: () => api.get('/sync/status'),
  
  startSync: (accountId) => api.post('/sync/start', { accountId }),
  
  stopSync: (accountId) => api.post('/sync/stop', { accountId }),
  
  getSyncHistory: () => api.get('/sync/history'),
};

// Integration API
export const integrationApi = {
  getIntegrationStatus: () => api.get('/integrations/status'),
  
  testSlack: () => api.post('/integrations/slack/test'),
  
  testWebhook: () => api.post('/integrations/webhook/test'),
  
  updateSlackConfig: (data) => api.patch('/integrations/slack', data),
  
  updateWebhookConfig: (data) => api.patch('/integrations/webhook', data),
};

export default api;