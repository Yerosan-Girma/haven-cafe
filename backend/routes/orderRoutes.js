const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrders,
  getOrder,
  getMyOrders,
  updateOrderStatus,
  cancelOrder
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public route for creating simple orders (take-away, delivery)
router.post('/', createOrder);

// All other routes require authentication
router.use(protect);

router.route('/')
  .get(authorize('admin', 'staff'), getOrders);

router.get('/myorders', getMyOrders);

router.route('/:id')
  .get(getOrder);

router.put('/:id/status', authorize('admin', 'staff'), updateOrderStatus);
router.put('/:id/cancel', cancelOrder);

module.exports = router;