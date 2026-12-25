const mongoose = require('mongoose');
const Counter = require('./Counter');

const orderItemSchema = new mongoose.Schema({
  menuItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MenuItem',
    required: false
  },
  name: String,
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1']
  },
  price: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative']
  },
  specialInstructions: String
});

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  customerName: {
    type: String,
    trim: true,
    maxlength: [80, 'Customer name cannot exceed 80 characters']
  },
  customerEmail: {
    type: String,
    trim: true,
    lowercase: true,
    match: [
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      'Please add a valid email'
    ]
  },
  isCustomOrder: {
    type: Boolean,
    default: false
  },
  orderItems: {
    type: [orderItemSchema],
    validate: {
      validator: (items) => Array.isArray(items) && items.length > 0,
      message: 'Order must contain at least one item'
    }
  },
  orderType: {
    type: String,
    enum: ['dine-in', 'takeaway', 'delivery'],
    required: true
  },
  tableNumber: {
    type: Number,
    min: [1, 'Table number must be positive'],
    required: function() {
      return this.orderType === 'dine-in';
    }
  },
  deliveryAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    instructions: String
  },
  contactPhone: {
    type: String,
    required: [true, 'Contact phone is required'],
    trim: true
  },
  scheduledTime: {
    type: String,
    trim: true
  },
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  tax: {
    type: Number,
    required: true,
    min: 0
  },
  deliveryFee: {
    type: Number,
    default: 0,
    min: 0
  },
  discount: {
    type: Number,
    default: 0,
    min: 0
  },
  total: {
    type: Number,
    required: true,
    min: 0
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'online'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentDetails: {
    provider: {
      type: String,
      enum: ['cash', 'simulated-gateway'],
      default: 'cash'
    },
    transactionId: String,
    cardBrand: String,
    cardLast4: String,
    simulatedOutcome: {
      type: String,
      enum: ['pending', 'approved', 'declined', 'refunded'],
      default: 'pending'
    },
    paidAt: Date,
    failureReason: String
  },
  orderStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'completed', 'cancelled'],
    default: 'pending'
  },
  estimatedTime: {
    type: Number // in minutes
  },
  notes: String,
  requiresApproval: {
    type: Boolean,
    default: true
  },
  autoApproved: {
    type: Boolean,
    default: false
  },
  approvedAt: Date,
  adminNotified: {
    type: Boolean,
    default: true
  },
  adminAcknowledged: {
    type: Boolean,
    default: false
  },
  adminAcknowledgedAt: Date,
  adminNotificationMessage: String,
  idempotencyKey: {
    type: String,
    unique: true,
    sparse: true,
    trim: true
  },
  orderNumber: {
    type: String,
    unique: true
  }
}, {
  timestamps: true
});

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ paymentStatus: 1, adminAcknowledged: 1, createdAt: -1 });

// Generate monotonic, collision-resistant order number and enforce paid auto-approval invariants
orderSchema.pre('save', async function() {
  if (this.paymentStatus === 'paid') {
    this.requiresApproval = false;
    this.autoApproved = true;
    this.adminNotified = true;
    if (!this.approvedAt) {
      this.approvedAt = new Date();
    }
    if (this.orderStatus === 'pending') {
      this.orderStatus = 'confirmed';
    }
  }

  if (!this.orderNumber) {
    const seq = await Counter.getNextSequence('orderNumber', async () => {
      const existing = await mongoose.model('Order')
        .find({ orderNumber: /^ORD-\d+$/ })
        .select('orderNumber')
        .lean();
      let max = 0;
      for (const doc of existing) {
        const num = Number.parseInt(doc.orderNumber.slice(4), 10);
        if (Number.isFinite(num) && num > max) max = num;
      }
      return max;
    });
    this.orderNumber = `ORD-${String(seq).padStart(6, '0')}`;
  }
});

module.exports = mongoose.model('Order', orderSchema);
