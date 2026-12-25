const { rateLimit } = require('express-rate-limit');

/**
 * Recursively strips MongoDB operator keys (`$...`) and dotted paths from
 * untrusted objects to mitigate NoSQL injection across Express 5 handlers.
 */
function sanitizePlainObject(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizePlainObject);
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) continue;
      clean[key] = sanitizePlainObject(val);
    }
    return clean;
  }
  return value;
}

/**
 * Express middleware that sanitizes req.body against `$` / `.` MongoDB operators.
 * Query parameters are allowlisted explicitly in controllers because Express 5
 * exposes req.query as a read-only getter.
 */
function sanitizeBody(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizePlainObject(req.body);
  }
  next();
}

const isTestEnv = () =>
  process.env.NODE_ENV === 'test' && process.env.ENABLE_RATE_LIMIT_TEST !== 'true';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestEnv,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.'
  }
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestEnv,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again shortly.'
  }
});

module.exports = {
  sanitizePlainObject,
  sanitizeBody,
  authLimiter,
  apiLimiter
};
