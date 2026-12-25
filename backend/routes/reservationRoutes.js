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
  body('time').trim().notEmpty().withMessage('Time is required'),
  body('guests').isInt({ min: 1, max: 500 }).withMessage('Guests must be between 1 and 500')
];

router.get('/myreservations', protect, getMyReservations);

router.route('/')
  .get(protect, authorize('admin', 'staff'), getReservations)
  .post(optionalProtect, reservationValidation, createReservation);

router.route('/:id')
  .get(optionalProtect, getReservation)
  .put(protect, updateReservation)
  .delete(protect, authorize('admin', 'staff'), deleteReservation);

module.exports = router;
