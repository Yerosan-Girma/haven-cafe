const express = require('express');
const router = express.Router();
const {
  getReservations,
  getReservation,
  createReservation,
  updateReservation,
  deleteReservation,
  getMyReservations
} = require('../controllers/reservationController');
const { protect, optionalProtect, authorize } = require('../middleware/authMiddleware');
const { body } = require('express-validator');

// Validation rules
const reservationValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('time').notEmpty().withMessage('Time is required'),
  body('guests').isInt({ min: 1, max: 20 }).withMessage('Guests must be between 1 and 20')
];

router.get('/myreservations', protect, getMyReservations);

router.route('/')
  .get(protect, authorize('admin', 'staff'), getReservations)
  .post(optionalProtect, reservationValidation, createReservation); // optionalProtect: links to user account if logged in

router.route('/:id')
  .get(getReservation)
  .put(protect, authorize('admin', 'staff'), updateReservation)
  .delete(protect, authorize('admin'), deleteReservation);

module.exports = router;