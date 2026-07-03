import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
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

// API functions
export const menuAPI = {
  getAll: (params) => api.get('/menu', { params }),
  getFeatured: () => api.get('/menu/featured'),
  getByCategory: (category) => api.get(`/menu/category/${category}`),
  getById: (id) => api.get(`/menu/${id}`),
};

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
};

export const reservationAPI = {
  create: (data) => api.post('/reservations', data),
  getMyReservations: () => api.get('/reservations/myreservations'),
};

export const contactAPI = {
  submit: (data) => api.post('/contact', data),
};

export default api;