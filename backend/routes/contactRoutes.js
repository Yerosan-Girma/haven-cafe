const express = require('express');
const router = express.Router();
const {
  submitContact,
  getContacts,
  updateContactStatus
} = require('../controllers/contactController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { body } = require('express-validator');

const contactValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('message').trim().notEmpty().withMessage('Message is required')
];

router.post('/', contactValidation, submitContact);
router.get('/', protect, authorize('admin', 'staff'), getContacts);
router.put('/:id', protect, authorize('admin', 'staff'), updateContactStatus);

module.exports = router;