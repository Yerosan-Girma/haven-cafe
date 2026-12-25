const express = require('express');
const router = express.Router();
const { upload, hasCloudinaryConfig } = require('../middleware/uploadMiddleware');
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   POST /api/upload
// @desc    Upload an image to Cloudinary
// @access  Private/Admin/Staff
router.post('/', protect, authorize('admin', 'staff'), (req, res, next) => {
  if (!hasCloudinaryConfig) {
    return res.status(503).json({
      success: false,
      message: 'Image upload service is not configured. Please provide an image URL instead.'
    });
  }
  return upload.single('image')(req, res, next);
}, (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please upload an image' });
  }

  res.status(200).json({
    success: true,
    data: req.file.path // Secure Cloudinary URL
  });
});

module.exports = router;
