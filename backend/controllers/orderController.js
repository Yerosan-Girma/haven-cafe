const mongoose = require('mongoose');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const { simulatePayment } = require('../utils/paymentSimulator');
const { canTransitionOrderStatus } = require('../utils/orderStateMachine');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const roundCurrency = (amount) => Math.round((Number(amount) + Number.EPSILON) * 100) / 100;

function buildAdminOrderAnnouncement({ customerName, orderType, items = [], customText = '', total = 0, isPaid = false }) {
  const who = customerName || 'Customer';
  const summary = customText
    ? customText.slice(0, 120)
    : items.map((item) => `${item.quantity}x ${item.name}`).join(', ');
  const formattedTotal = Number(total || 0).toFixed(2);
  if (isPaid) {
    return `Paid ${orderType} order by ${who}: ${summary} ($${formattedTotal}) — Auto-approved for fulfillment (no admin approval required).`;
  }
  return `New ${orderType} order by ${who}: ${summary} ($${formattedTotal}) — Cash payment pending.`;
}

// @desc    Create new order
// @route   POST /api/orders
// @access  Public (guests with contact info) / Private (authenticated users)
exports.createOrder = async (req, res) => {
  try {
    const {
      orderItems,
      orderType,
      tableNumber,
      deliveryAddress,
      contactPhone,
      paymentMethod,
      paymentSimulation,
      notes,
      specialInstructions,
      estimatedTime,
      pickupTime,
      deliveryTime,
      name,
      email,
      customerName,
      customerEmail
    } = req.body;

    if (!['dine-in', 'takeaway', 'delivery'].includes(orderType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order type. Must be dine-in, takeaway, or delivery.'
      });
    }

    if (!['cash', 'card', 'online'].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment method. Must be cash, card, or online.'
      });
    }

    const phone = String(contactPhone || '').trim();
    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Contact phone number is required'
      });
    }

    const resolvedName = String(customerName || name || req.user?.name || '').trim();
    const resolvedEmail = String(customerEmail || email || req.user?.email || '').trim().toLowerCase();

    if (!req.user) {
      if (!resolvedName) {
        return res.status(400).json({
          success: false,
          message: 'Customer name is required for guest orders'
        });
      }
      if (!resolvedEmail || !EMAIL_REGEX.test(resolvedEmail)) {
        return res.status(400).json({
          success: false,
          message: 'A valid email address is required for guest orders'
        });
      }
    }

    let parsedTableNumber;
    if (orderType === 'dine-in') {
      parsedTableNumber = Number(tableNumber);
      if (!Number.isInteger(parsedTableNumber) || parsedTableNumber < 1) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid positive table number for dine-in orders'
        });
      }
    }

    if (orderType === 'delivery') {
      if (
        !deliveryAddress ||
        !String(deliveryAddress.street || '').trim() ||
        !String(deliveryAddress.city || '').trim() ||
        !String(deliveryAddress.zipCode || '').trim()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Street, city, and ZIP code are required for delivery orders'
        });
      }
    }

    const idempotencyKey = String(req.get('Idempotency-Key') || req.body.clientRequestId || '').trim() || undefined;
    if (idempotencyKey) {
      const existingOrder = await Order.findOne({ idempotencyKey });
      if (existingOrder) {
        return res.status(200).json({
          success: true,
          deduplicated: true,
          data: existingOrder
        });
      }
    }

    const combinedNotes = [notes, specialInstructions].filter(Boolean).join('\n').trim() || undefined;
    const scheduledTime = pickupTime || deliveryTime || undefined;

    // Handle simple text-based custom orders (for Take Away and Home Delivery quick forms)
    if (typeof orderItems === 'string') {
      const customText = orderItems.trim();
      if (!customText) {
        return res.status(400).json({
          success: false,
          message: 'Please list your order items'
        });
      }

      const deliveryFee = orderType === 'delivery' ? 5 : 0;
      const subtotal = 0;
      const tax = 0;
      const total = deliveryFee;

      const simResult = simulatePayment({
        paymentMethod,
        amount: total,
        paymentSimulation
      });

      if (!simResult.ok) {
        return res.status(simResult.statusCode || 402).json({
          success: false,
          message: simResult.failureReason,
          paymentStatus: simResult.paymentStatus,
          paymentDetails: simResult.paymentDetails
        });
      }

      const isPaid = simResult.paymentStatus === 'paid';
      const approvedAt = isPaid ? new Date() : undefined;
      const orderData = {
        user: req.user?.id,
        customerName: resolvedName || undefined,
        customerEmail: resolvedEmail || undefined,
        idempotencyKey,
        isCustomOrder: true,
        orderType,
        orderItems: [{
          name: 'Custom Order',
          quantity: 1,
          price: 0,
          specialInstructions: customText
        }],
        contactPhone: phone,
        scheduledTime,
        paymentMethod,
        paymentStatus: simResult.paymentStatus,
        paymentDetails: simResult.paymentDetails,
        orderStatus: simResult.orderStatus,
        requiresApproval: !isPaid,
        autoApproved: isPaid,
        approvedAt,
        adminNotified: true,
        adminAcknowledged: false,
        adminNotificationMessage: buildAdminOrderAnnouncement({
          customerName: resolvedName,
          orderType,
          customText,
          total,
          isPaid
        }),
        notes: combinedNotes,
        estimatedTime: estimatedTime || (orderType === 'delivery' ? 45 : 30),
        subtotal,
        tax,
        deliveryFee,
        total
      };

      if (orderType === 'delivery') {
        orderData.deliveryAddress = deliveryAddress;
      }
      if (orderType === 'dine-in') {
        orderData.tableNumber = parsedTableNumber;
      }

      const order = await Order.create(orderData);
      return res.status(201).json({
        success: true,
        data: order
      });
    }

    // Handle catalog menu-based orders
    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No order items provided'
      });
    }

    let subtotal = 0;
    const items = [];

    for (const item of orderItems) {
      if (!item || !item.menuItem || !mongoose.Types.ObjectId.isValid(item.menuItem)) {
        return res.status(400).json({
          success: false,
          message: `Invalid menu item ID: ${item?.menuItem}`
        });
      }

      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: 'Item quantity must be a positive whole number'
        });
      }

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
      items.push({
        menuItem: menuItem._id,
        name: menuItem.name,
        quantity,
        price,
        specialInstructions: item.specialInstructions || ''
      });

      subtotal += price * quantity;
    }

    subtotal = roundCurrency(subtotal);
    const tax = roundCurrency(subtotal * 0.08);
    const deliveryFee = orderType === 'delivery' ? (subtotal > 30 ? 0 : 5.0) : 0;
    const total = roundCurrency(subtotal + tax + deliveryFee);

    const simResult = simulatePayment({
      paymentMethod,
      amount: total,
      paymentSimulation
    });

    if (!simResult.ok) {
      return res.status(simResult.statusCode || 402).json({
        success: false,
        message: simResult.failureReason,
        paymentStatus: simResult.paymentStatus,
        paymentDetails: simResult.paymentDetails
      });
    }

    const isPaid = simResult.paymentStatus === 'paid';
    const order = await Order.create({
      user: req.user?.id,
      customerName: resolvedName || undefined,
      customerEmail: resolvedEmail || undefined,
      idempotencyKey,
      isCustomOrder: false,
      orderItems: items,
      orderType,
      tableNumber: orderType === 'dine-in' ? parsedTableNumber : undefined,
      deliveryAddress: orderType === 'delivery' ? deliveryAddress : undefined,
      contactPhone: phone,
      scheduledTime,
      subtotal,
      tax,
      deliveryFee,
      total,
      paymentMethod,
      paymentStatus: simResult.paymentStatus,
      paymentDetails: simResult.paymentDetails,
      orderStatus: simResult.orderStatus,
      requiresApproval: !isPaid,
      autoApproved: isPaid,
      approvedAt: isPaid ? new Date() : undefined,
      adminNotified: true,
      adminAcknowledged: false,
      adminNotificationMessage: buildAdminOrderAnnouncement({
        customerName: resolvedName,
        orderType,
        items,
        total,
        isPaid
      }),
      estimatedTime: estimatedTime || (orderType === 'delivery' ? 45 : 20),
      notes: combinedNotes
    });

    res.status(201).json({
      success: true,
      data: order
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
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid order field format'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Simulate payment for an existing pending order
// @route   POST /api/orders/:id/simulate-payment
// @access  Private
exports.simulateOrderPayment = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const isOwner = order.user && order.user.toString() === req.user.id;
    const isStaff = req.user.role === 'admin' || req.user.role === 'staff';
    if (!isOwner && !isStaff) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to pay for this order'
      });
    }

    if (order.orderStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot pay for a cancelled order'
      });
    }

    if (order.paymentStatus === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Order is already paid'
      });
    }

    const method = req.body.paymentMethod || (order.paymentMethod === 'cash' ? 'card' : order.paymentMethod);
    if (!['card', 'online'].includes(method)) {
      return res.status(400).json({
        success: false,
        message: 'Simulated payment requires card or online payment method'
      });
    }

    const simResult = simulatePayment({
      paymentMethod: method,
      amount: order.total,
      paymentSimulation: req.body.paymentSimulation
    });

    if (!simResult.ok) {
      order.paymentStatus = 'failed';
      order.paymentDetails = simResult.paymentDetails;
      await order.save();

      return res.status(simResult.statusCode || 402).json({
        success: false,
        message: simResult.failureReason,
        paymentStatus: order.paymentStatus,
        data: order
      });
    }

    order.paymentMethod = method;
    order.paymentStatus = simResult.paymentStatus;
    order.paymentDetails = simResult.paymentDetails;
    order.requiresApproval = false;
    order.autoApproved = true;
    order.approvedAt = new Date();
    order.adminNotified = true;
    order.adminAcknowledged = false;
    order.adminAcknowledgedAt = undefined;
    order.adminNotificationMessage = buildAdminOrderAnnouncement({
      customerName: order.customerName || req.user?.name,
      orderType: order.orderType,
      items: order.orderItems || [],
      total: order.total,
      isPaid: true
    });
    if (order.orderStatus === 'pending') {
      order.orderStatus = simResult.orderStatus || 'confirmed';
    }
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

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin/Staff
exports.getOrders = async (req, res) => {
  try {
    const filter = {};
    if (typeof req.query.orderStatus === 'string' && ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'completed', 'cancelled'].includes(req.query.orderStatus)) {
      filter.orderStatus = req.query.orderStatus;
    }
    if (typeof req.query.paymentStatus === 'string' && ['pending', 'paid', 'failed', 'refunded'].includes(req.query.paymentStatus)) {
      filter.paymentStatus = req.query.paymentStatus;
    }
    if (typeof req.query.orderType === 'string' && ['dine-in', 'takeaway', 'delivery'].includes(req.query.orderType)) {
      filter.orderType = req.query.orderType;
    }
    if (typeof req.query.user === 'string' && mongoose.Types.ObjectId.isValid(req.query.user)) {
      filter.user = req.query.user;
    }

    let query = Order.find(filter)
      .populate({
        path: 'user',
        select: 'name email phone'
      });

    const allowedSort = new Set(['createdAt', '-createdAt', 'total', '-total']);
    const sortBy = typeof req.query.sort === 'string' && allowedSort.has(req.query.sort.trim())
      ? req.query.sort.trim()
      : '-createdAt';
    query = query.sort(sortBy);

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Order.countDocuments(filter);

    query = query.skip(startIndex).limit(limit);
    const orders = await query;

    const pagination = {};
    if (endIndex < total) {
      pagination.next = { page: page + 1, limit };
    }
    if (startIndex > 0) {
      pagination.prev = { page: page - 1, limit };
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
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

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

    const isOwner = order.user && order.user._id.toString() === req.user.id;
    const isStaff = req.user.role === 'admin' || req.user.role === 'staff';
    if (!isOwner && !isStaff) {
      return res.status(403).json({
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
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const { orderStatus, status, paymentStatus, estimatedTime } = req.body;
    const resolvedOrderStatus = orderStatus || status;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (resolvedOrderStatus) {
      if (!canTransitionOrderStatus(order.orderStatus, resolvedOrderStatus)) {
        return res.status(400).json({
          success: false,
          message: `Cannot transition order from ${order.orderStatus} to ${resolvedOrderStatus}`
        });
      }
      order.orderStatus = resolvedOrderStatus;
      if (resolvedOrderStatus === 'cancelled' && order.paymentStatus === 'paid' && !paymentStatus) {
        order.paymentStatus = 'refunded';
        if (order.paymentDetails) order.paymentDetails.simulatedOutcome = 'refunded';
      }
    }
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (estimatedTime !== undefined) order.estimatedTime = estimatedTime;

    await order.save();

    res.json({
      success: true,
      data: order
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

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const isOwner = order.user && order.user.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this order'
      });
    }

    if (['delivered', 'completed', 'cancelled'].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled. Current status: ${order.orderStatus}`
      });
    }

    order.orderStatus = 'cancelled';
    if (order.paymentStatus === 'paid') {
      order.paymentStatus = 'refunded';
      if (order.paymentDetails) {
        order.paymentDetails.simulatedOutcome = 'refunded';
      }
    }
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
