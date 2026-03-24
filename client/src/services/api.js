import axios from 'axios';

// Base API URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('token');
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
    // Handle errors globally
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// ============ TRACTOR APIs ============

export const tractorApi = {
  // Get all tractors
  getAll: () => api.get('/tractors'),

  // Get single tractor by ID
  getById: (id) => api.get(`/tractors/${id}`),

  // Add new tractor
  create: (data) => api.post('/tractors', data),

  // Update tractor
  update: (id, data) => api.put(`/tractors/${id}`, data),

  // Delete tractor
  delete: (id) => api.delete(`/tractors/${id}`),

  // Get dashboard stats
  getDashboardStats: () => api.get('/tractors/stats/dashboard'),
};

// ============ USAGE APIs ============

export const usageApi = {
  // Get all usage logs
  getAll: (params = {}) => api.get('/usage', { params }),

  // Get usage history for specific tractor
  getByTractor: (tractorId, params = {}) => api.get(`/usage/${tractorId}`, { params }),

  // Add usage log
  create: (data) => api.post('/usage', data),

  // Delete usage log
  delete: (id) => api.delete(`/usage/log/${id}`),

  // Get usage trends
  getTrends: () => api.get('/usage/stats/trends'),
};

// ============ HEALTH APIs ============

export const healthApi = {
  // Calculate health from input
  calculate: (data) => api.post('/health', data),

  // Get specific tractor health
  getTractorHealth: (id) => api.get(`/health/tractor/${id}`),

  // Get health overview for all tractors
  getOverview: () => api.get('/health/overview'),

  // Get maintenance alerts
  getAlerts: () => api.get('/health/alerts'),
};

export default api;
