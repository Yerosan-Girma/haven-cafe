const express = require('express');
const router = express.Router();
const {
  getMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  getMenuByCategory,
  getFeaturedItems
} = require('../controllers/menuController');
const reviewRouter = require('./reviewRoutes');
const { protect, authorize } = require('../middleware/authMiddleware');

// Re-route nested review requests (/api/menu/:menuItemId/reviews)
router.use('/:menuItemId/reviews', reviewRouter);

router.get('/featured', getFeaturedItems);
router.get('/category/:category', getMenuByCategory);

router.route('/')
  .get(getMenuItems)
  .post(protect, authorize('admin', 'staff'), createMenuItem);

router.route('/:id')
  .get(getMenuItem)
  .put(protect, authorize('admin', 'staff'), updateMenuItem)
  .delete(protect, authorize('admin', 'staff'), deleteMenuItem);

module.exports = router;
