const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const Reservation = require('../models/Reservation');
const sendEmail = require('../utils/sendEmail');
const escapeHtml = require('../utils/escapeHtml');

const MAX_GUESTS_BY_SERVICE = {
  'dine-in': 20,
  'private-events': 100,
  'catering': 500
};

function parseDayBounds(dateInput) {
  if (!dateInput) return null;

  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    const dayStart = new Date(`${dateInput.trim()}T00:00:00.000Z`);
    if (Number.isNaN(dayStart.getTime())) return null;
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
    return { dayStart, dayEnd, isoDay: dateInput.trim() };
  }

  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return null;
  const isoDay = parsed.toISOString().slice(0, 10);
  const dayStart = new Date(`${isoDay}T00:00:00.000Z`);
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
  return { dayStart, dayEnd, isoDay };
}

// @desc    Create new reservation
// @route   POST /api/reservations
// @access  Public / Optional Auth
exports.createReservation = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array().map(e => e.msg).join(', '),
        errors: errors.array()
      });
    }

    const {
      serviceType = 'dine-in',
      name,
      email,
      phone,
      date,
      time,
      guests,
      occasion,
      specialRequests,
      tablePreference,
      cateringDetails,
      eventDetails
    } = req.body;

    if (!['dine-in', 'private-events', 'catering'].includes(serviceType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid service type. Use order endpoints for take-away and home-delivery.'
      });
    }

    const guestCount = Number(guests);
    const maxGuests = MAX_GUESTS_BY_SERVICE[serviceType] || 20;
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > maxGuests) {
      return res.status(400).json({
        success: false,
        message: `Guests must be between 1 and ${maxGuests} for ${serviceType}`
      });
    }

    const bounds = parseDayBounds(date);
    if (!bounds) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid reservation date'
      });
    }

    const todayIso = new Date().toISOString().slice(0, 10);
    if (bounds.isoDay < todayIso) {
      return res.status(400).json({
        success: false,
        message: 'Reservation date cannot be in the past'
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    if (serviceType === 'dine-in') {
      const existingReservation = await Reservation.findOne({
        email: normalizedEmail,
        serviceType: 'dine-in',
        date: { $gte: bounds.dayStart, $lt: bounds.dayEnd },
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

    const reservationData = {
      serviceType,
      name: String(name).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      date: bounds.dayStart,
      time: String(time).trim(),
      guests: guestCount,
      occasion: occasion || 'none',
      specialRequests: specialRequests || '',
      tablePreference: tablePreference || 'no-preference'
    };

    if (serviceType === 'private-events' && eventDetails) {
      if (!String(eventDetails.eventType || '').trim()) {
        return res.status(400).json({
          success: false,
          message: 'Event type is required for private event reservations'
        });
      }
      reservationData.eventDetails = {
        eventType: String(eventDetails.eventType).trim(),
        setupRequirements: eventDetails.setupRequirements || '',
        decoration: eventDetails.decoration || ''
      };
    }

    if (serviceType === 'catering' && cateringDetails) {
      if (!String(cateringDetails.menuType || '').trim()) {
        return res.status(400).json({
          success: false,
          message: 'Menu type is required for catering requests'
        });
      }
      const cleanCatering = {
        menuType: String(cateringDetails.menuType).trim(),
        dietaryRestrictions: cateringDetails.dietaryRestrictions || ''
      };
      if (cateringDetails.budget !== '' && cateringDetails.budget !== undefined && cateringDetails.budget !== null) {
        const numericBudget = Number(cateringDetails.budget);
        if (!Number.isNaN(numericBudget) && numericBudget >= 0) {
          cleanCatering.budget = numericBudget;
        }
      }
      reservationData.cateringDetails = cleanCatering;
    }

    if (req.user) {
      reservationData.user = req.user.id;
    }

    const reservation = await Reservation.create(reservationData);

    // Send confirmation email without failing reservation creation if SMTP is unavailable
    try {
      await sendEmail({
        email: normalizedEmail,
        subject: `Reservation Confirmation - ${reservation.confirmationNumber}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Reservation Request Received!</h2>
            <p>Dear ${escapeHtml(reservationData.name)},</p>
            <p>Your reservation has been recorded with the following details:</p>
            <div style="background: #f9f9f9; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <p><strong>Confirmation Number:</strong> ${escapeHtml(reservation.confirmationNumber)}</p>
              <p><strong>Service:</strong> ${escapeHtml(serviceType)}</p>
              <p><strong>Date:</strong> ${escapeHtml(bounds.isoDay)}</p>
              <p><strong>Time:</strong> ${escapeHtml(reservationData.time)}</p>
              <p><strong>Guests:</strong> ${escapeHtml(reservationData.guests)}</p>
              ${specialRequests ? `<p><strong>Special Requests:</strong> ${escapeHtml(specialRequests)}</p>` : ''}
            </div>
            <p>Thank you for choosing Haven Cafe!</p>
          </div>
        `
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError.message);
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
        message: messages.join(', ')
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
    const filter = {};
    if (typeof req.query.status === 'string' && ['pending', 'confirmed', 'cancelled', 'completed', 'no-show'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (typeof req.query.serviceType === 'string' && ['dine-in', 'take-away', 'home-delivery', 'catering', 'private-events'].includes(req.query.serviceType)) {
      filter.serviceType = req.query.serviceType;
    }
    if (typeof req.query.date === 'string') {
      const bounds = parseDayBounds(req.query.date);
      if (bounds) filter.date = { $gte: bounds.dayStart, $lt: bounds.dayEnd };
    }

    let query = Reservation.find(filter)
      .populate({
        path: 'user',
        select: 'name email phone'
      });

    const allowedSort = new Set(['date', '-date', 'createdAt', '-createdAt', 'date time']);
    const sortBy = typeof req.query.sort === 'string' && allowedSort.has(req.query.sort.trim())
      ? req.query.sort.trim()
      : 'date time';
    query = query.sort(sortBy);

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Reservation.countDocuments(filter);

    query = query.skip(startIndex).limit(limit);
    const reservations = await query;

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
// @access  Public (limited summary) / Private (full details for owner/admin/staff)
exports.getReservation = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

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

    const isOwner = Boolean(
      req.user && reservation.user && reservation.user._id.toString() === req.user.id
    );
    const isStaff = Boolean(req.user && ['admin', 'staff'].includes(req.user.role));

    if (!isOwner && !isStaff) {
      return res.json({
        success: true,
        data: {
          _id: reservation._id,
          confirmationNumber: reservation.confirmationNumber,
          serviceType: reservation.serviceType,
          status: reservation.status,
          date: reservation.date,
          time: reservation.time,
          guests: reservation.guests
        }
      });
    }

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
// @access  Private/Admin/Staff (or owner for cancellation)
exports.updateReservation = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    let reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    const isOwner = Boolean(reservation.user && reservation.user.toString() === req.user.id);
    const isStaff = ['admin', 'staff'].includes(req.user.role);

    if (!isOwner && !isStaff) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this reservation'
      });
    }

    const allowedFields = ['date', 'time', 'guests', 'occasion', 'specialRequests', 'tablePreference'];
    if (isStaff) {
      allowedFields.push('status', 'adminNotes');
    }

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (isOwner && !isStaff && req.body.status === 'cancelled') {
      updates.status = 'cancelled';
    }

    reservation = await Reservation.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      data: reservation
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

// @desc    Delete reservation
// @route   DELETE /api/reservations/:id
// @access  Private/Admin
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
