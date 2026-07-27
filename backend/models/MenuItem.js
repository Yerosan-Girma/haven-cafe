const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add menu item name'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  price: {
    type: Number,
    required: [true, 'Please add a price']
  },
  discountPrice: {
    type: Number
  },
  category: {
    type: String,
    required: true,
    enum: [
      'coffee',
      'tea',
      'espresso',
      'pastries',
      'sandwiches',
      'desserts',
      'beverages',
      'specials'
    ]
  },
  subcategory: {
    type: String,
    enum: [
      'hot-coffee',
      'cold-coffee',
      'black-coffee',
      'green-tea',
      'herbal-tea',
      'croissants',
      'muffins',
      'cakes',
      'cookies'
    ]
  },
  image: {
    type: String,
    required: [true, 'Please add an image']
  },
  ingredients: [String],
  isVegetarian: {
    type: Boolean,
    default: false
  },
  isVegan: {
    type: Boolean,
    default: false
  },
  isGlutenFree: {
    type: Boolean,
    default: false
  },
  allergens: [String],
  preparationTime: {
    type: Number, // in minutes
    default: 10
  },
  calories: Number,
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  numReviews: {
    type: Number,
    default: 0
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  tags: [String],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Create index for search
menuItemSchema.index({ name: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('MenuItem', menuItemSchema);