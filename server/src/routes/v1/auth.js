const express = require('express');
const router = express.Router();
const authController = require('../../controllers/authController');
const { authenticate } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { registerSchema, loginSchema } = require('../../validators/authValidator');
const { rateLimiter, authRateLimiter } = require('../../middleware/rateLimiter');

/**
 * Authentication Routes
 * Base path: /api/v1/auth
 */

// Public routes with rate limiting
// Registration: 3 per 15 min in production; relaxed in development
const REGISTER_LIMIT = process.env.NODE_ENV === 'production' ? 3 : 20;
router.post(
  '/register',
  rateLimiter(REGISTER_LIMIT, 15 * 60 * 1000, 'Too many registration attempts. Please try again later'),
  validate(registerSchema),
  authController.register.bind(authController)
);

// Login: 5 attempts per 15 minutes per email/IP
router.post(
  '/login',
  authRateLimiter,
  validate(loginSchema),
  authController.login.bind(authController)
);

// Protected routes
router.get('/me', authenticate, authController.getCurrentUser.bind(authController));

module.exports = router;
