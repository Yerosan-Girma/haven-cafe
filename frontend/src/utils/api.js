import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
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
  (error) => Promise.reject(error)
);

// Response interceptor to detect expired/invalid sessions cleanly
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    if (status === 401 && !url.includes('/auth/login') && !url.includes('/auth/register')) {
      localStorage.removeItem('token');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth:expired'));
      }
    }
    return Promise.reject(error);
  }
);

export const menuAPI = {
  getAll: (params) => api.get('/menu', { params }),
  getFeatured: () => api.get('/menu/featured'),
  getByCategory: (category) => api.get(`/menu/category/${category}`),
  getById: (id) => api.get(`/menu/${id}`),
  create: (data) => api.post('/menu', data),
  update: (id, data) => api.put(`/menu/${id}`, data),
  remove: (id) => api.delete(`/menu/${id}`),
  getReviews: (menuItemId) => api.get(`/menu/${menuItemId}/reviews`),
  addReview: (menuItemId, data) => api.post(`/menu/${menuItemId}/reviews`, data),
  updateReview: (reviewId, data) => api.put(`/reviews/${reviewId}`, data),
  deleteReview: (reviewId) => api.delete(`/reviews/${reviewId}`),
};

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  updateDetails: (data) => api.put('/auth/updatedetails', data),
  updatePassword: (data) => api.put('/auth/updatepassword', data),
};

export const reservationAPI = {
  create: (data) => api.post('/reservations', data),
  getMyReservations: () => api.get('/reservations/myreservations'),
  update: (id, data) => api.put(`/reservations/${id}`, data),
};

export const orderAPI = {
  create: (data, config = {}) => api.post('/orders', data, config),
  getMyOrders: () => api.get('/orders/myorders'),
  getById: (id) => api.get(`/orders/${id}`),
  cancel: (id) => api.put(`/orders/${id}/cancel`),
  simulatePayment: (id, data) => api.post(`/orders/${id}/simulate-payment`, data),
};

export const contactAPI = {
  submit: (data) => api.post('/contact', data),
  getAll: (params) => api.get('/contact', { params }),
  reply: (id, data) => api.put(`/contact/${id}`, data),
};

export const uploadAPI = {
  uploadImage: (formData) =>
    api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard'),
  getAllUsers: () => api.get('/admin/users'),
  getUser: (id) => api.get(`/admin/users/${id}`),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}`, { role }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getAllReservations: () => api.get('/admin/reservations'),
  getReservation: (id) => api.get(`/admin/reservations/${id}`),
  updateReservationStatus: (id, status, adminNotes) =>
    api.put(`/admin/reservations/${id}/status`, { status, adminNotes }),
  deleteReservation: (id) => api.delete(`/admin/reservations/${id}`),
  getAllOrders: () => api.get('/admin/orders'),
  acknowledgeOrder: (id) => api.put(`/admin/orders/${id}/acknowledge`),
  updateOrderStatus: (id, orderStatus, paymentStatus) =>
    api.put(`/admin/orders/${id}/status`, {
      orderStatus,
      ...(paymentStatus ? { paymentStatus } : {}),
    }),
  deleteOrder: (id) => api.delete(`/admin/orders/${id}`),
};

export default api;
