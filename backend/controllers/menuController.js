const mongoose = require('mongoose');
const MenuItem = require('../models/MenuItem');
const Review = require('../models/Review');

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const ALLOWED_SORT_FIELDS = new Set(['createdAt', '-createdAt', 'price', '-price', 'rating', '-rating', 'name', '-name']);
const ALLOWED_CATEGORIES = new Set(['coffee', 'tea', 'espresso', 'pastries', 'sandwiches', 'desserts', 'beverages', 'specials']);

// @desc    Get all menu items
// @route   GET /api/menu
// @access  Public
exports.getMenuItems = async (req, res) => {
  try {
    const filter = {};

    if (typeof req.query.category === 'string' && ALLOWED_CATEGORIES.has(req.query.category)) {
      filter.category = req.query.category;
    }
    if (typeof req.query.subcategory === 'string' && req.query.subcategory.trim()) {
      filter.subcategory = req.query.subcategory.trim();
    }
    for (const boolField of ['isAvailable', 'isFeatured', 'isVegetarian', 'isVegan', 'isGlutenFree']) {
      if (req.query[boolField] === 'true') filter[boolField] = true;
      else if (req.query[boolField] === 'false') filter[boolField] = false;
    }

    const minPrice = req.query.minPrice !== undefined ? Number(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice !== undefined ? Number(req.query.maxPrice) : null;
    if ((minPrice !== null && !Number.isNaN(minPrice)) || (maxPrice !== null && !Number.isNaN(maxPrice))) {
      filter.price = {};
      if (minPrice !== null && !Number.isNaN(minPrice)) filter.price.$gte = minPrice;
      if (maxPrice !== null && !Number.isNaN(maxPrice)) filter.price.$lte = maxPrice;
    }

    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      const regex = new RegExp(escapeRegex(req.query.search.trim().slice(0, 80)), 'i');
      filter.$or = [
        { name: regex },
        { description: regex },
        { category: regex },
        { tags: regex }
      ];
    }

    let query = MenuItem.find(filter);

    if (typeof req.query.select === 'string' && req.query.select.trim()) {
      const safeFields = req.query.select
        .split(',')
        .map(f => f.trim())
        .filter(f => /^[a-zA-Z0-9_]+$/.test(f))
        .join(' ');
      if (safeFields) query = query.select(safeFields);
    }

    const sortBy = typeof req.query.sort === 'string' && ALLOWED_SORT_FIELDS.has(req.query.sort.trim())
      ? req.query.sort.trim()
      : '-createdAt';
    query = query.sort(sortBy);

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 50;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await MenuItem.countDocuments(filter);

    query = query.skip(startIndex).limit(limit);
    const menuItems = await query;

    const pagination = {};
    if (endIndex < total) {
      pagination.next = { page: page + 1, limit };
    }
    if (startIndex > 0) {
      pagination.prev = { page: page - 1, limit };
    }

    res.json({
      success: true,
      count: menuItems.length,
      total,
      pagination,
      data: menuItems
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Get single menu item
// @route   GET /api/menu/:id
// @access  Public
exports.getMenuItem = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    const menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    res.json({
      success: true,
      data: menuItem
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Create menu item
// @route   POST /api/menu
// @access  Private/Admin/Staff
exports.createMenuItem = async (req, res) => {
  try {
    const payload = { ...req.body, createdBy: req.user.id };
    const menuItem = await MenuItem.create(payload);

    res.status(201).json({
      success: true,
      data: menuItem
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

// @desc    Update menu item
// @route   PUT /api/menu/:id
// @access  Private/Admin/Staff
exports.updateMenuItem = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    let menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    menuItem = await MenuItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      data: menuItem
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

// @desc    Delete menu item
// @route   DELETE /api/menu/:id
// @access  Private/Admin
exports.deleteMenuItem = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    const menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    await Review.deleteMany({ menuItem: menuItem._id });
    await menuItem.deleteOne();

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

// @desc    Get menu items by category
// @route   GET /api/menu/category/:category
// @access  Public
exports.getMenuByCategory = async (req, res) => {
  try {
    const menuItems = await MenuItem.find({
      category: req.params.category,
      isAvailable: true
    });

    res.json({
      success: true,
      count: menuItems.length,
      data: menuItems
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Get featured menu items
// @route   GET /api/menu/featured
// @access  Public
exports.getFeaturedItems = async (req, res) => {
  try {
    const menuItems = await MenuItem.find({
      isFeatured: true,
      isAvailable: true
    }).limit(8);

    res.json({
      success: true,
      count: menuItems.length,
      data: menuItems
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};
