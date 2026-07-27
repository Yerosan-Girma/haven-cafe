const Reservation = require('../models/Reservation');
const sendEmail = require('../utils/sendEmail');

// @desc    Create new reservation
// @route   POST /api/reservations
// @access  Public
exports.createReservation = async (req, res) => {
  try {
    const {
      serviceType,
      name,
      email,
      phone,
      date,
      time,
      guests,
      occasion,
      specialRequests,
      tablePreference,
      eventDetails
    } = req.body;

    // Validate service type
    if (serviceType && !['dine-in', 'private-events'].includes(serviceType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid service type. Use order endpoints for take-away, delivery, and catering.'
      });
    }

    // Check if date is in the past (compare date only, not time)
    const reservationDate = new Date(date);
    reservationDate.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (reservationDate < today) {
      return res.status(400).json({
        success: false,
        message: 'Reservation date cannot be in the past'
      });
    }

    // Check for duplicate reservation (same email, date, and time) - only for dine-in
    if (serviceType === 'dine-in') {
      const existingReservation = await Reservation.findOne({
        email,
        date,
        time,
        status: { $in: ['pending', 'confirmed'] }
      });

      if (existingReservation) {
        return res.status(400).json({
          success: false,
          message: 'You already have a reservation for this date and time'
        });
      }
    }

    // Check if user is logged in
    const reservationData = {
      serviceType: serviceType || 'dine-in',
      name,
      email,
      phone,
      date,
      time,
      guests,
      occasion: occasion || 'none',
      specialRequests: specialRequests || '',
      tablePreference: tablePreference || 'no-preference'
    };

    // Add event details for private events
    if (serviceType === 'private-events' && eventDetails) {
      reservationData.eventDetails = eventDetails;
    }

    // Add user ID if authenticated
    if (req.user) {
      reservationData.user = req.user.id;
    }

    const reservation = await Reservation.create(reservationData);

    // Send confirmation email
    try {
      await sendEmail({
        email: email,
        subject: `Reservation Confirmation - ${reservation.confirmationNumber}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Reservation Confirmed!</h2>
            <p>Dear ${name},</p>
            <p>Your reservation has been confirmed with the following details:</p>
            
            <div style="background: #f9f9f9; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <p><strong>Confirmation Number:</strong> ${reservation.confirmationNumber}</p>
              <p><strong>Date:</strong> ${new Date(date).toLocaleDateString()}</p>
              <p><strong>Time:</strong> ${time}</p>
              <p><strong>Guests:</strong> ${guests}</p>
              <p><strong>Table Preference:</strong> ${tablePreference || 'No preference'}</p>
              ${specialRequests ? `<p><strong>Special Requests:</strong> ${specialRequests}</p>` : ''}
            </div>
            
            <p>If you need to modify or cancel your reservation, please contact us.</p>
            <p>Thank you for choosing our café!</p>
          </div>
        `
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      // Don't fail the reservation if email fails
    }

    res.status(201).json({
      success: true,
      data: reservation
    });
  } catch (error) {
    console.error(error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: messages
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Get all reservations
// @route   GET /api/reservations
// @access  Private/Admin/Staff
exports.getReservations = async (req, res) => {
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
    query = Reservation.find(JSON.parse(queryStr))
      .populate({
        path: 'user',
        select: 'name email phone'
      });

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('date time');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Reservation.countDocuments();

    query = query.skip(startIndex).limit(limit);

    // Execute query
    const reservations = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = { page: page + 1, limit };
    }

    if (startIndex > 0) {
      pagination.prev = { page: page - 1, limit };
    }

    res.json({
      success: true,
      count: reservations.length,
      pagination,
      data: reservations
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
// @route   GET /api/reservations/:id
// @access  Public/Private
exports.getReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate({
        path: 'user',
        select: 'name email phone'
      });

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    // If user is authenticated and owns the reservation, or is admin/staff
    if (req.user) {
      if (reservation.user && 
          reservation.user._id.toString() !== req.user.id && 
          req.user.role !== 'admin' && 
          req.user.role !== 'staff') {
        // Return limited info for non-owners
        return res.json({
          success: true,
          data: {
            confirmationNumber: reservation.confirmationNumber,
            status: reservation.status,
            date: reservation.date,
            time: reservation.time,
            guests: reservation.guests
          }
        });
      }
    }

    res.json({
      success: true,
      data: reservation
    });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Get logged in user reservations
// @route   GET /api/reservations/myreservations
// @access  Private
exports.getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: req.user.id })
      .sort('-date');

    res.json({
      success: true,
      count: reservations.length,
      data: reservations
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Update reservation
// @route   PUT /api/reservations/:id
// @access  Private/Admin/Staff
exports.updateReservation = async (req, res) => {
  try {
    let reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    // Check ownership or admin/staff
    if (reservation.user && 
        reservation.user.toString() !== req.user.id && 
        req.user.role !== 'admin' && 
        req.user.role !== 'staff') {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this reservation'
      });
    }

    reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    res.json({
      success: true,
      data: reservation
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
// @route   DELETE /api/reservations/:id
// @access  Private/Admin
exports.deleteReservation = async (req, res) => {
  try {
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