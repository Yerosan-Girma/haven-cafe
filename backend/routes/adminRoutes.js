const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUser,
  updateUserRole,
  deleteUser,
  getAllReservations,
  getReservation,
  updateReservationStatus,
  deleteReservation,
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  acknowledgeOrder,
  deleteOrder
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All admin routes require authentication and admin role
router.use(protect);
router.use(authorize('admin', 'staff'));

// Dashboard stats
router.get('/dashboard', getDashboardStats);

// User management
router.get('/users', getAllUsers);
router.get('/users/:id', getUser);
router.put('/users/:id', updateUserRole);
router.delete('/users/:id', deleteUser);

// Reservation management
router.get('/reservations', getAllReservations);
router.get('/reservations/:id', getReservation);
router.put('/reservations/:id/status', updateReservationStatus);
router.delete('/reservations/:id', deleteReservation);

// Order management
router.get('/orders', getAllOrders);
router.put('/orders/:id/acknowledge', acknowledgeOrder);
router.put('/orders/:id/status', updateOrderStatus);
router.delete('/orders/:id', deleteOrder);

module.exports = router;
