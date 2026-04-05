const express = require('express');
const router = express.Router();
const authController = require('../../controllers/authController');
const userManagementController = require('../../controllers/userManagementController');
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

// ─── Public: password reset & invite acceptance ───────────────────────
// Rate-limited: 5 per 15 min to prevent abuse
const resetLimiter = rateLimiter(5, 15 * 60 * 1000, 'Too many requests. Please try again later');

router.post('/forgot-password', resetLimiter, userManagementController.forgotPassword.bind(userManagementController));
router.post('/reset-password', resetLimiter, userManagementController.resetPassword.bind(userManagementController));
router.post('/accept-invite', resetLimiter, userManagementController.acceptInvite.bind(userManagementController));

// Validate a token (invite or password_reset) — used by frontend before showing form
router.get('/validate-token', userManagementController.validateToken.bind(userManagementController));

// ─── Protected: own profile management ───────────────────────────────
router.get('/profile', authenticate, userManagementController.getProfile.bind(userManagementController));
router.patch('/profile', authenticate, userManagementController.updateProfile.bind(userManagementController));
router.patch('/change-password', authenticate, userManagementController.changePassword.bind(userManagementController));

module.exports = router;
