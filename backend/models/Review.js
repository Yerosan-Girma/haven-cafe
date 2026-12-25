const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Review must belong to a user']
  },
  menuItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MenuItem',
    required: [true, 'Review must belong to a menu item']
  },
  rating: {
    type: Number,
    required: [true, 'Please add a rating between 1 and 5'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot be more than 5']
  },
  title: {
    type: String,
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  comment: {
    type: String,
    required: [true, 'Please add a comment'],
    maxlength: [500, 'Comment cannot be more than 500 characters']
  },
  isApproved: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Prevent user from submitting more than one review per menu item
reviewSchema.index({ menuItem: 1, user: 1 }, { unique: true });

// Static method to calculate and persist average rating + review count on MenuItem
reviewSchema.statics.getAverageRating = async function(menuItemId) {
  if (!menuItemId) return;

  const id = typeof menuItemId === 'string'
    ? new mongoose.Types.ObjectId(menuItemId)
    : menuItemId;

  const obj = await this.aggregate([
    {
      $match: { menuItem: id, isApproved: true }
    },
    {
      $group: {
        _id: '$menuItem',
        averageRating: { $avg: '$rating' },
        numReviews: { $sum: 1 }
      }
    }
  ]);

  const rating = obj[0] ? Math.round(obj[0].averageRating * 10) / 10 : 0;
  const numReviews = obj[0] ? obj[0].numReviews : 0;

  try {
    await this.model('MenuItem').findByIdAndUpdate(id, {
      rating,
      numReviews
    });
  } catch (err) {
    console.error('Failed to update menu item rating:', err);
  }
};

// Recalculate rating and numReviews after save, update, or deletion
reviewSchema.post('save', async function(doc) {
  if (doc) {
    await doc.constructor.getAverageRating(doc.menuItem);
  }
});

reviewSchema.post('findOneAndUpdate', async function(doc) {
  if (doc) {
    await doc.constructor.getAverageRating(doc.menuItem);
  }
});

reviewSchema.post('deleteOne', { document: true, query: false }, async function(doc) {
  if (doc) {
    await doc.constructor.getAverageRating(doc.menuItem);
  }
});

reviewSchema.post('findOneAndDelete', async function(doc) {
  if (doc) {
    await doc.constructor.getAverageRating(doc.menuItem);
  }
});

module.exports = mongoose.model('Review', reviewSchema);
