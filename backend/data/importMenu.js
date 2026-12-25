const { createHash } = require('node:crypto');
const MenuItem = require('../models/MenuItem');
const menu = require('./menu.json');

// Stable primary keys allow retries without overwriting edited products.
async function importMenu() {
  const operations = [];
  for (const item of menu) {
    const _id = createHash('sha256').update('haven-cafe/v1/' + item.name).digest('hex').slice(0, 24);
    const doc = new MenuItem({ ...item, _id });
    await doc.validate();
    const now = new Date();
    operations.push({
      updateOne: {
        filter: { $or: [{ _id: doc._id }, { name: item.name }] },
        update: { $setOnInsert: { ...doc.toObject(), createdAt: now, updatedAt: now } },
        timestamps: false,
        upsert: true
      }
    });
  }
  const result = await MenuItem.bulkWrite(operations);
  return { added: result.upsertedCount, preserved: result.matchedCount };
}

module.exports = importMenu;
