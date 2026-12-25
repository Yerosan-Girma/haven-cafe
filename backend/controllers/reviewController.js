const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const Review = require('../models/Review');
const MenuItem = require('../models/MenuItem');

// @desc    Get all reviews or reviews for a specific menu item
// @route   GET /api/reviews
// @route   GET /api/menu/:menuItemId/reviews
// @access  Public
exports.getReviews = async (req, res) => {
  try {
    const menuItemId = req.params.menuItemId || req.query.menuItem;
    const filter = { isApproved: true };

    if (menuItemId) {
      if (!mongoose.Types.ObjectId.isValid(menuItemId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid menu item ID'
        });
      }
      filter.menuItem = menuItemId;
    }

    let query = Review.find(filter)
      .populate({
        path: 'user',
        select: 'name profileImage'
      })
      .populate({
        path: 'menuItem',
        select: 'name category image'
      });

    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Review.countDocuments(filter);

    query = query.skip(startIndex).limit(limit);
    const reviews = await query;

    const pagination = {};
    if (endIndex < total) {
      pagination.next = { page: page + 1, limit };
    }
    if (startIndex > 0) {
      pagination.prev = { page: page - 1, limit };
    }

    res.json({
      success: true,
      count: reviews.length,
      total,
      pagination,
      data: reviews
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Get single review
// @route   GET /api/reviews/:id
// @route   GET /api/menu/:menuItemId/reviews/:id
// @access  Public
exports.getReview = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    const review = await Review.findById(req.params.id)
      .populate({
        path: 'user',
        select: 'name profileImage'
      })
      .populate({
        path: 'menuItem',
        select: 'name category'
      });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    res.json({
      success: true,
      data: review
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Add review
// @route   POST /api/menu/:menuItemId/reviews
// @route   POST /api/reviews
// @access  Private
exports.addReview = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array().map(e => e.msg).join(', '),
        errors: errors.array()
      });
    }

    const menuItemId = req.params.menuItemId || req.body.menuItem;
    if (!menuItemId || !mongoose.Types.ObjectId.isValid(menuItemId)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid menu item ID'
      });
    }

    const menuItem = await MenuItem.findById(menuItemId);
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    const existingReview = await Review.findOne({
      user: req.user.id,
      menuItem: menuItemId
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this item'
      });
    }

    const review = await Review.create({
      rating: Number(req.body.rating),
      title: req.body.title ? String(req.body.title).trim() : undefined,
      comment: String(req.body.comment).trim(),
      menuItem: menuItemId,
      user: req.user.id
    });

    await Review.getAverageRating(menuItemId);
    await review.populate({ path: 'user', select: 'name profileImage' });

    res.status(201).json({
      success: true,
      data: review
    });
  } catch (error) {
    console.error(error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this item'
      });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @route   PUT /api/menu/:menuItemId/reviews/:id
// @access  Private
exports.updateReview = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    let review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this review'
      });
    }

    const updates = {};
    if (req.body.rating !== undefined) updates.rating = Number(req.body.rating);
    if (req.body.title !== undefined) updates.title = String(req.body.title).trim();
    if (req.body.comment !== undefined) updates.comment = String(req.body.comment).trim();
    if (req.body.isApproved !== undefined && req.user.role === 'admin') {
      updates.isApproved = Boolean(req.body.isApproved);
    }

    review = await Review.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    }).populate({ path: 'user', select: 'name profileImage' });

    await Review.getAverageRating(review.menuItem);

    res.json({
      success: true,
      data: review
    });
  } catch (error) {
    console.error(error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @route   DELETE /api/menu/:menuItemId/reviews/:id
// @access  Private
exports.deleteReview = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this review'
      });
    }

    const menuItemId = review.menuItem;
    await review.deleteOne();
    await Review.getAverageRating(menuItemId);

    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};
