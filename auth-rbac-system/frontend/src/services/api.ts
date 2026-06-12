import axios, { AxiosInstance } from 'axios';


const API_BASE_URL = 'http://localhost:8080';

// Create Axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add token to every request
api.interceptors.request.use(
  (config) => {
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

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data: any) => api.post('/api/auth/register', data),
  login: (data: any) => api.post('/api/auth/login', data),
  createAdmin: (data: any) => api.post('/api/auth/create-admin', data),
  adminExists: () => api.get('/api/auth/admin-exists'),
};

export const userAPI = {
  getProfile: () => api.get('/api/user/profile'),
  getDashboard: () => api.get('/api/user/dashboard'),
};

export const adminAPI = {
  getAllUsers: () => api.get('/api/admin/users'),
  deleteUser: (id: number) => api.delete(`/api/admin/user/${id}`),
};

export default api;
