const mongoose = require('mongoose');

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
    required: [true, 'Please provide your name']
  },
  email: {
    type: String,
    required: [true, 'Please provide your email'],
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  phone: {
    type: String,
    required: [true, 'Please provide phone number']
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
    max: [100, 'Maximum 100 guests allowed']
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

// Generate confirmation number
reservationSchema.pre('save', async function() {
  if (!this.confirmationNumber) {
    const count = await mongoose.model('Reservation').countDocuments();
    this.confirmationNumber = `RES-${String(count + 1).padStart(5, '0')}`;
  }
});

module.exports = mongoose.model('Reservation', reservationSchema);