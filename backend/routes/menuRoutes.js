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
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/featured', getFeaturedItems);
router.get('/category/:category', getMenuByCategory);
router.route('/')
  .get(getMenuItems)
  .post(protect, authorize('admin', 'staff'), createMenuItem);
router.route('/:id')
  .get(getMenuItem)
  .put(protect, authorize('admin', 'staff'), updateMenuItem)
  .delete(protect, authorize('admin'), deleteMenuItem);

module.exports = router;