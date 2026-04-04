/**
 * Rate Limiting Middleware
 * Protects against brute force and DoS attacks
 */

const { TooManyRequestsError } = require('../utils/errors');
const logger = require('../config/logger');

// In-memory store for rate limiting (in production, use Redis)
const requestStore = new Map();
const loginAttemptStore = new Map();

/**
 * Clean up old entries from stores
 */
function cleanupStore(store, maxAge) {
  const now = Date.now();
  for (const [key, data] of store.entries()) {
    if (now - data.firstRequest > maxAge) {
      store.delete(key);
    }
  }
}

// Run cleanup every 5 minutes
setInterval(() => {
  cleanupStore(requestStore, 15 * 60 * 1000); // 15 minutes
  cleanupStore(loginAttemptStore, 15 * 60 * 1000);
}, 5 * 60 * 1000);

/**
 * General rate limiter
 * @param {number} maxRequests - Maximum requests allowed
 * @param {number} windowMs - Time window in milliseconds
 * @param {string} message - Error message
 */
function rateLimiter(maxRequests = 100, windowMs = 15 * 60 * 1000, message = 'Too many requests') {
  return (req, res, next) => {
    const identifier = req.ip || req.connection.remoteAddress || 'unknown';
    const now = Date.now();

    if (!requestStore.has(identifier)) {
      requestStore.set(identifier, {
        count: 1,
        firstRequest: now,
      });
      return next();
    }

    const userData = requestStore.get(identifier);

    // Reset if window has passed
    if (now - userData.firstRequest > windowMs) {
      requestStore.set(identifier, {
        count: 1,
        firstRequest: now,
      });
      return next();
    }

    // Increment count
    userData.count++;

    // Check if limit exceeded
    if (userData.count > maxRequests) {
      logger.warn(
        {
          ip: identifier,
          count: userData.count,
          endpoint: req.path,
        },
        'Rate limit exceeded'
      );

      throw new TooManyRequestsError(message);
    }

    next();
  };
}

/**
 * Strict rate limiter for authentication endpoints
 * Prevents brute force attacks
 */
function authRateLimiter(req, res, next) {
  const identifier = req.body.email || req.ip || 'unknown';
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxAttempts = 5;

  if (!loginAttemptStore.has(identifier)) {
    loginAttemptStore.set(identifier, {
      count: 1,
      firstAttempt: now,
      locked: false,
      lockExpiry: null,
    });
    return next();
  }

  const attemptData = loginAttemptStore.get(identifier);

  // Check if account is locked
  if (attemptData.locked && now < attemptData.lockExpiry) {
    const remainingTime = Math.ceil((attemptData.lockExpiry - now) / 1000 / 60);
    logger.warn(
      {
        identifier,
        remainingTime,
      },
      'Login attempt on locked account'
    );

    throw new TooManyRequestsError(
      `Account temporarily locked. Please try again in ${remainingTime} minutes`
    );
  }

  // Reset if lock expired or window passed
  if (now - attemptData.firstAttempt > windowMs || (attemptData.locked && now >= attemptData.lockExpiry)) {
    loginAttemptStore.set(identifier, {
      count: 1,
      firstAttempt: now,
      locked: false,
      lockExpiry: null,
    });
    return next();
  }

  // Increment count
  attemptData.count++;

  // Lock account if max attempts exceeded
  if (attemptData.count > maxAttempts) {
    attemptData.locked = true;
    attemptData.lockExpiry = now + windowMs;

    logger.warn(
      {
        identifier,
        attempts: attemptData.count,
      },
      'Account locked due to too many failed attempts'
    );

    throw new TooManyRequestsError(
      'Too many failed attempts. Account locked for 15 minutes'
    );
  }

  next();
}

/**
 * Reset login attempts for successful login
 */
function resetLoginAttempts(identifier) {
  if (loginAttemptStore.has(identifier)) {
    loginAttemptStore.delete(identifier);
  }
}

module.exports = {
  rateLimiter,
  authRateLimiter,
  resetLoginAttempts,
};
