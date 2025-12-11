import axios from 'axios';
import type { User } from '../contexts/UserContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API functions
export const authAPI = {
  // Register new user
  register: async (data: {
    email: string;
    password: string;
    name: string;
    role: 'student' | 'teacher' | 'parent';
  }) => {
    const response = await api.post('/api/auth/register', data);
    return response.data;
  },

  // Login user
  login: async (data: { email: string; password: string }) => {
    const response = await api.post('/api/auth/login', data);
    return response.data;
  },

  // Google OAuth login
  googleLogin: async (data: { credential: string; role: 'student' | 'teacher' | 'parent' | '' }) => {
    const response = await api.post('/api/auth/google', data);
    return response.data;
  },

  // Facebook OAuth login
  facebookLogin: async (data: { 
    accessToken: string; 
    userID: string; 
    role: 'student' | 'teacher' | 'parent' | '' 
  }) => {
    const response = await api.post('/api/auth/facebook', data);
    return response.data;
  },

  // Get user profile
  getProfile: async () => {
    const response = await api.get('/api/auth/profile');
    return response.data;
  },
};

// Token management
export const tokenManager = {
  setToken: (token: string) => {
    localStorage.setItem('authToken', token);
  },

  getToken: () => {
    return localStorage.getItem('authToken');
  },

  removeToken: () => {
    localStorage.removeItem('authToken');
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('authToken');
  },
};

export default api;
