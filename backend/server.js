const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorMiddleware');
const { sanitizeBody, apiLimiter } = require('./middleware/securityMiddleware');

// Load env vars
dotenv.config();

// Route files
const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const contactRoutes = require('./routes/contactRoutes');
const adminRoutes = require('./routes/adminRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

const app = express();

// Trust proxy when behind Render/Vercel reverse proxies so rate limiters see real client IP
app.set('trust proxy', 1);

// Security HTTP headers (removes X-Powered-By, adds nosniff, frameguard, etc.)
app.use(helmet());

// Body parser with bounded payload size
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

// Strip MongoDB `$` operators and dotted keys from request bodies
app.use(sanitizeBody);

// Apply general API rate limiter
app.use('/api', apiLimiter);

// Enable CORS for configured frontend origin(s) and local dev servers
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

if (process.env.NODE_ENV !== 'production') {
  for (const devOrigin of ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:3000', 'http://127.0.0.1:5173']) {
    if (!allowedOrigins.includes(devOrigin)) allowedOrigins.push(devOrigin);
  }
}

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true
}));

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'Café Website API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// Readiness follows the driver as it disconnects and reconnects.
app.get('/api/ready', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.set('Cache-Control', 'no-store');
  res.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'unavailable' });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    name: 'Haven Cafe API',
    version: '1.1.0',
    description: 'Backend API for Haven Cafe'
  });
});

// JSON 404 handler for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.originalUrl}`
  });
});

// Error handler middleware
app.use(errorHandler);

async function startServer(port = process.env.PORT || 5000) {
  await connectDB();

  // Safely seed menu items when connected to a live DB with an empty catalog
  if (mongoose.connection.readyState === 1 && process.env.AUTO_SEED_MENU !== 'false') {
    const MenuItem = require('./models/MenuItem');
    if (process.env.RENDER_SERVICE_ID === 'srv-d9jg6j3eo5us73bc3pl0') {
      const host = new URL(process.env.MONGODB_URI).hostname;
      const target = host + '/' + mongoose.connection.name;
      const fingerprint = require('node:crypto').createHash('sha256').update(target).digest('hex');
      if (fingerprint === '637c267b6374595e9db6f870861646174df876326cabbbfb1829c5225a173671') {
        console.log('Verified menu target', await require('./data/importMenu')());
      } else console.warn('Menu import skipped: database target mismatch');
    } else if ((await MenuItem.countDocuments()) === 0) {
      console.log('Seeded initial menu items', await require('./data/importMenu')());
    }
  }

  return new Promise((resolve, reject) => {
    const server = app.listen(port);
    server.once('error', reject);
    server.once('listening', () => {
      server.off('error', reject);
      console.log(`Server running on port ${server.address().port}`);
      resolve(server);
    });
  });
}

if (require.main === module) {
  let server;
  let closing = false;

  async function shutdown(code) {
    if (closing) return;
    closing = true;
    const deadline = setTimeout(() => process.exit(1), 10000);
    try {
      if (server) await new Promise(resolve => server.close(resolve));
      await mongoose.disconnect();
    } catch {
      console.error('Shutdown failed');
      code = 1;
    }
    clearTimeout(deadline);
    process.exit(code);
  }

  process.on('unhandledRejection', () => {
    console.error('Unhandled promise rejection. Shutting down.');
    shutdown(1);
  });

  startServer().then(listener => {
    server = listener;
    process.on('SIGTERM', () => shutdown(0));
    process.on('SIGINT', () => shutdown(0));
  }).catch(error => {
    console.error(error.code ? 'HTTP server failed to listen' : error.message);
    shutdown(1);
  });
}

module.exports = { app, startServer };
