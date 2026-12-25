const mongoose = require('mongoose');
const User = require('../models/User');
const Reservation = require('../models/Reservation');
const Order = require('../models/Order');
const Review = require('../models/Review');
const MenuItem = require('../models/MenuItem');
const Contact = require('../models/Contact');
const { canTransitionOrderStatus } = require('../utils/orderStateMachine');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin/Staff
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Get single user
// @route   GET /api/admin/users/:id
// @access  Private/Admin/Staff
exports.getUser = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
exports.updateUserRole = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const { role } = req.body;
    if (!['customer', 'admin', 'staff'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be customer, staff, or admin.'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    await user.deleteOne();

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Get all reservations
// @route   GET /api/admin/reservations
// @access  Private/Admin/Staff
exports.getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate('user', 'name email phone')
      .sort({ date: -1 });

    res.json({
      success: true,
      count: reservations.length,
      reservations
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Get single reservation
// @route   GET /api/admin/reservations/:id
// @access  Private/Admin/Staff
exports.getReservation = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    const reservation = await Reservation.findById(req.params.id)
      .populate('user', 'name email phone');

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    res.json({
      success: true,
      reservation
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Update reservation status
// @route   PUT /api/admin/reservations/:id/status
// @access  Private/Admin/Staff
exports.updateReservationStatus = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    const { status, adminNotes } = req.body;
    const updateData = {};
    if (status) updateData.status = status;
    if (adminNotes !== undefined) updateData.adminNotes = adminNotes;

    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    res.json({
      success: true,
      reservation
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

// @desc    Delete order
// @route   DELETE /api/admin/orders/:id
// @access  Private/Admin/Staff
exports.deleteOrder = async (req, res) => {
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

    await order.deleteOne();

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

// @desc    Delete reservation
// @route   DELETE /api/admin/reservations/:id
// @access  Private/Admin/Staff
exports.deleteReservation = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    await reservation.deleteOne();

    res.json({
      success: true,
      message: 'Reservation deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Get dashboard statistics and recent order announcements
// @route   GET /api/admin/dashboard
// @access  Private/Admin/Staff
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalReservations,
      pendingReservations,
      confirmedReservations,
      totalOrders,
      pendingOrders,
      autoApprovedOrders,
      unacknowledgedPaidOrders,
      totalReviews,
      totalMenuItems,
      unreadContacts,
      revenueSummary
    ] = await Promise.all([
      User.countDocuments(),
      Reservation.countDocuments(),
      Reservation.countDocuments({ status: 'pending' }),
      Reservation.countDocuments({ status: 'confirmed' }),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: 'pending' }),
      Order.countDocuments({ paymentStatus: 'paid', autoApproved: true, orderStatus: { $ne: 'cancelled' } }),
      Order.countDocuments({ paymentStatus: 'paid', adminAcknowledged: false, orderStatus: { $ne: 'cancelled' } }),
      Review.countDocuments(),
      MenuItem.countDocuments(),
      Contact.countDocuments({ status: 'unread' }),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$total' } } }
      ])
    ]);

    const recentOrders = await Order.find()
      .populate('user', 'name email phone')
      .populate('orderItems.menuItem', 'name price image')
      .sort({ createdAt: -1 })
      .limit(8);

    const recentReservations = await Reservation.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5);

    const todayStr = new Date().toISOString().slice(0, 10);
    const today = new Date(`${todayStr}T00:00:00.000Z`);
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    const potentialConflicts = await Reservation.aggregate([
      {
        $match: {
          date: { $gte: today, $lt: tomorrow },
          status: { $in: ['pending', 'confirmed'] }
        }
      },
      {
        $group: {
          _id: { date: '$date', time: '$time' },
          count: { $sum: 1 },
          reservations: { $push: '$$ROOT' }
        }
      },
      {
        $match: { count: { $gt: 3 } }
      }
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalReservations,
        pendingReservations,
        confirmedReservations,
        totalOrders,
        pendingOrders,
        autoApprovedOrders,
        unacknowledgedPaidOrders,
        totalReviews,
        totalMenuItems,
        unreadContacts,
        totalRevenue: revenueSummary[0] ? Math.round(revenueSummary[0].totalRevenue * 100) / 100 : 0
      },
      recentOrders,
      recentReservations,
      recentUsers,
      potentialConflicts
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
// @route   GET /api/admin/orders
// @access  Private/Admin/Staff
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email phone')
      .populate('orderItems.menuItem', 'name price image')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders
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
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin/Staff
exports.updateOrderStatus = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const existingOrder = await Order.findById(req.params.id);
    if (!existingOrder) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const { orderStatus, status, paymentStatus, estimatedTime } = req.body;
    const updates = {};

    const resolvedOrderStatus = orderStatus || status;
    if (resolvedOrderStatus !== undefined) {
      if (!canTransitionOrderStatus(existingOrder.orderStatus, resolvedOrderStatus)) {
        return res.status(400).json({
          success: false,
          message: `Cannot transition order from ${existingOrder.orderStatus} to ${resolvedOrderStatus}`
        });
      }
      updates.orderStatus = resolvedOrderStatus;
      if (resolvedOrderStatus === 'cancelled' && existingOrder.paymentStatus === 'paid' && paymentStatus === undefined) {
        updates.paymentStatus = 'refunded';
        if (existingOrder.paymentDetails) {
          updates['paymentDetails.simulatedOutcome'] = 'refunded';
        }
      }
    }
    if (paymentStatus !== undefined) {
      updates.paymentStatus = paymentStatus;
      if (paymentStatus === 'paid') {
        updates.requiresApproval = false;
        updates.autoApproved = true;
        updates.approvedAt = existingOrder.approvedAt || new Date();
      }
    }
    if (estimatedTime !== undefined) {
      updates.estimatedTime = estimatedTime;
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )
      .populate('user', 'name email phone')
      .populate('orderItems.menuItem', 'name price image');

    res.json({
      success: true,
      order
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

// @desc    Acknowledge a customer order announcement on admin dashboard
// @route   PUT /api/admin/orders/:id/acknowledge
// @access  Private/Admin/Staff
exports.acknowledgeOrder = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        adminNotified: true,
        adminAcknowledged: true,
        adminAcknowledgedAt: new Date()
      },
      { new: true }
    )
      .populate('user', 'name email phone')
      .populate('orderItems.menuItem', 'name price image');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};
