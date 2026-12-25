const mongoose = require('mongoose');
const Counter = require('./Counter');

const reservationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  serviceType: {
    type: String,
    required: [true, 'Please select a service type'],
    enum: ['dine-in', 'take-away', 'home-delivery', 'catering', 'private-events'],
    default: 'dine-in'
  },
  name: {
    type: String,
    required: [true, 'Please provide your name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please provide your email'],
    lowercase: true,
    trim: true,
    match: [
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      'Please add a valid email'
    ]
  },
  phone: {
    type: String,
    required: [true, 'Please provide phone number'],
    trim: true
  },
  date: {
    type: Date,
    required: [true, 'Please provide reservation date']
  },
  time: {
    type: String,
    required: [true, 'Please provide reservation time']
  },
  guests: {
    type: Number,
    required: [true, 'Please provide number of guests'],
    min: [1, 'Minimum 1 guest required'],
    max: [500, 'Maximum 500 guests allowed']
  },
  occasion: {
    type: String,
    enum: ['none', 'birthday', 'anniversary', 'business', 'other'],
    default: 'none'
  },
  specialRequests: {
    type: String,
    maxlength: [500, 'Special requests cannot exceed 500 characters']
  },
  tablePreference: {
    type: String,
    enum: ['indoor', 'outdoor', 'window', 'no-preference'],
    default: 'no-preference'
  },
  // Service-specific fields
  deliveryAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String
  },
  cateringDetails: {
    menuType: String,
    budget: Number,
    dietaryRestrictions: String
  },
  eventDetails: {
    eventType: String,
    setupRequirements: String,
    decoration: String
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no-show'],
    default: 'pending'
  },
  confirmationNumber: {
    type: String,
    unique: true
  },
  adminNotes: {
    type: String,
    maxlength: [500, 'Admin notes cannot exceed 500 characters']
  }
}, {
  timestamps: true
});

reservationSchema.index({ user: 1, date: -1 });
reservationSchema.index({ email: 1, date: 1, time: 1, status: 1 });

// Generate monotonic confirmation number so deleted bookings never cause duplicates
reservationSchema.pre('save', async function() {
  if (!this.confirmationNumber) {
    const seq = await Counter.getNextSequence('reservationConfirmation', async () => {
      const existing = await mongoose.model('Reservation')
        .find({ confirmationNumber: /^RES-\d+$/ })
        .select('confirmationNumber')
        .lean();
      let max = 0;
      for (const doc of existing) {
        const num = Number.parseInt(doc.confirmationNumber.slice(4), 10);
        if (Number.isFinite(num) && num > max) max = num;
      }
      return max;
    });
    this.confirmationNumber = `RES-${String(seq).padStart(5, '0')}`;
  }
});

module.exports = mongoose.model('Reservation', reservationSchema);
