const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');

// @desc    Create new order
// @route   POST /api/orders
// @access  Public (for simple orders) / Private (for menu orders)
exports.createOrder = async (req, res) => {
  try {
    const {
      orderItems,
      orderType,
      tableNumber,
      deliveryAddress,
      contactPhone,
      paymentMethod,
      notes,
      specialInstructions,
      estimatedTime,
      // For simple text-based orders
      name,
      email
    } = req.body;

    // Handle simple text-based orders (for take-away and delivery forms)
    if (typeof orderItems === 'string' && orderItems) {
      // Create simple order without menu items
      const orderData = {
        orderType,
        orderItems: [{
          name: 'Custom Order',
          quantity: 1,
          price: 0, // Will be calculated by staff
          specialInstructions: orderItems
        }],
        contactPhone,
        paymentMethod,
        notes: specialInstructions || notes,
        estimatedTime: estimatedTime || (orderType === 'delivery' ? 45 : 30),
        subtotal: 0,
        tax: 0,
        deliveryFee: orderType === 'delivery' ? 5 : 0,
        total: 0,
        orderStatus: 'pending',
        paymentStatus: 'pending'
      };

      // Add delivery address if applicable
      if (orderType === 'delivery' && deliveryAddress) {
        orderData.deliveryAddress = deliveryAddress;
      }

      // Add user if authenticated
      if (req.user) {
        orderData.user = req.user.id;
      } else {
        // For guest orders, store name/email in notes
        orderData.notes = `${orderData.notes || ''}\nGuest Order - Name: ${name}, Email: ${email}`;
      }

      const order = await Order.create(orderData);
      return res.status(201).json({
        success: true,
        data: order
      });
    }

    // Handle menu-based orders (existing logic)
    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No order items'
      });
    }

    // Calculate prices
    let subtotal = 0;
    const items = [];

    for (const item of orderItems) {
      const menuItem = await MenuItem.findById(item.menuItem);
      
      if (!menuItem) {
        return res.status(404).json({
          success: false,
          message: `Menu item not found: ${item.menuItem}`
        });
      }

      if (!menuItem.isAvailable) {
        return res.status(400).json({
          success: false,
          message: `${menuItem.name} is currently unavailable`
        });
      }

      const price = menuItem.discountPrice || menuItem.price;
      const orderItem = {
        menuItem: menuItem._id,
        name: menuItem.name,
        quantity: item.quantity,
        price: price,
        specialInstructions: item.specialInstructions || ''
      };

      items.push(orderItem);
      subtotal += price * item.quantity;
    }

    // Calculate tax (assuming 8% tax)
    const taxRate = 0.08;
    const tax = subtotal * taxRate;

    // Delivery fee
    let deliveryFee = 0;
    if (orderType === 'delivery') {
      deliveryFee = subtotal > 30 ? 0 : 5.00; // Free delivery over $30
    }

    const total = subtotal + tax + deliveryFee;

    // Create order
    const order = await Order.create({
      user: req.user.id,
      orderItems: items,
      orderType,
      tableNumber: orderType === 'dine-in' ? tableNumber : undefined,
      deliveryAddress: orderType === 'delivery' ? deliveryAddress : undefined,
      contactPhone,
      subtotal,
      tax,
      deliveryFee,
      total,
      paymentMethod,
      notes
    });

    res.status(201).json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin/Staff
exports.getOrders = async (req, res) => {
  try {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Finding resource
    query = Order.find(JSON.parse(queryStr))
      .populate({
        path: 'user',
        select: 'name email phone'
      });

    // Select Fields
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      query = query.select(fields);
    }

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Order.countDocuments();

    query = query.skip(startIndex).limit(limit);

    // Execute query
    const orders = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.json({
      success: true,
      count: orders.length,
      pagination,
      data: orders
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate({
        path: 'user',
        select: 'name email phone'
      });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Make sure user owns order or is admin/staff
    if (order.user._id.toString() !== req.user.id && 
        req.user.role !== 'admin' && 
        req.user.role !== 'staff') {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to view this order'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .sort('-createdAt');

    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin/Staff
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus, paymentStatus, estimatedTime } = req.body;

    let order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Update fields
    if (orderStatus) order.orderStatus = orderStatus;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (estimatedTime) order.estimatedTime = estimatedTime;

    await order.save();

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Make sure user owns order
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to cancel this order'
      });
    }

    // Check if order can be cancelled
    if (['delivered', 'completed', 'cancelled'].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled. Current status: ${order.orderStatus}`
      });
    }

    order.orderStatus = 'cancelled';
    await order.save();

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};