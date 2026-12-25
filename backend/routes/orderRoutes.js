const express = require('express');
const router = express.Router();
const {
  createOrder,
  simulateOrderPayment,
  getOrders,
  getOrder,
  getMyOrders,
  updateOrderStatus,
  cancelOrder
} = require('../controllers/orderController');
const { protect, optionalProtect, authorize } = require('../middleware/authMiddleware');

// Public/authenticated route for creating orders (attaches req.user when signed in)
router.post('/', optionalProtect, createOrder);

// All other routes require authentication
router.use(protect);

router.route('/')
  .get(authorize('admin', 'staff'), getOrders);

router.get('/myorders', getMyOrders);

router.post('/:id/simulate-payment', simulateOrderPayment);

router.route('/:id')
  .get(getOrder);

router.put('/:id/status', authorize('admin', 'staff'), updateOrderStatus);
router.put('/:id/cancel', cancelOrder);

module.exports = router;
