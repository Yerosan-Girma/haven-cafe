const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true
  },
  seq: {
    type: Number,
    default: 0
  }
});

/**
 * Atomically increments and returns the next sequence number for a named counter.
 * On first initialization, seeds the counter from existing documents so deletions
 * never cause duplicate sequence numbers.
 */
counterSchema.statics.getNextSequence = async function(name, getExistingMax) {
  let counter = await this.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { returnDocument: 'after' }
  );

  if (counter) {
    return counter.seq;
  }

  const existingMax = typeof getExistingMax === 'function' ? await getExistingMax() : 0;

  await this.updateOne(
    { _id: name },
    { $setOnInsert: { seq: existingMax } },
    { upsert: true }
  );

  counter = await this.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { returnDocument: 'after', upsert: true }
  );

  return counter.seq;
};

module.exports = mongoose.model('Counter', counterSchema);
