const mongoose = require('mongoose');
const { setTimeout: sleep } = require('node:timers/promises');

const transient = new Set([
  'MongoNetworkError', 'MongoNetworkTimeoutError',
  'MongoServerSelectionError', 'MongooseServerSelectionError'
]);

async function connectDB({ uri = process.env.MONGODB_URI, wait = sleep } = {}) {
  if (!/^mongodb(\+srv)?:\/\/\S+$/.test(uri)) {
    throw new Error('Missing or invalid MONGODB_URI');
  }

  for (let attempt = 1; ; attempt++) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
      console.log('MongoDB Connected');
      return;
    } catch (error) {
      // Driver messages may contain credentials. Only report fixed messages.
      if ([error, error.cause].some(e => e && (e.code === 18 ||
          /bad auth|authentication failed/i.test(e.message)))) {
        throw new Error('MongoDB authentication failed. Check the database user and MONGODB_URI.');
      }
      if (error.name === 'MongoParseError') {
        throw new Error('Invalid MongoDB connection string. Check MONGODB_URI.');
      }
      if (attempt >= 3 || !transient.has(error.name)) {
        throw new Error('MongoDB connection failed. Check cluster availability and connection settings.');
      }
      const delay = 1000 * 2 ** (attempt - 1);
      console.warn(`MongoDB unavailable. Retrying in ${delay} ms.`);
      await wait(delay);
    }
  }
}

module.exports = connectDB;
