import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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

export const orderAPI = {
  create: (data) => api.post('/orders', data),
  getMyOrders: () => api.get('/orders/myorders'),
};

export const contactAPI = {
  submit: (data) => api.post('/contact', data),
};

export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard'),
  getAllUsers: () => api.get('/admin/users'),
  getUser: (id) => api.get(`/admin/users/${id}`),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}`, { role }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getAllReservations: () => api.get('/admin/reservations'),
  getReservation: (id) => api.get(`/admin/reservations/${id}`),
  updateReservationStatus: (id, status, adminNotes) => api.put(`/admin/reservations/${id}/status`, { status, adminNotes }),
  deleteReservation: (id) => api.delete(`/admin/reservations/${id}`),
  getAllOrders: () => api.get('/admin/orders'),
  updateOrderStatus: (id, status) => api.put(`/admin/orders/${id}/status`, { status }),
  deleteOrder: (id) => api.delete(`/admin/orders/${id}`),
};

export default api;