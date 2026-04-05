const express = require('express');
const router = express.Router();
const userManagementController = require('../../controllers/userManagementController');
const { authenticate, authorize } = require('../../middleware/auth');
const { rateLimiter } = require('../../middleware/rateLimiter');

/**
 * Admin Routes
 * Base path: /api/v1/admin
 *
 * All routes require authentication + admin role.
 */
const adminOnly = [authenticate, authorize('admin')];

// List all users in the company
router.get('/users', adminOnly, userManagementController.listUsers.bind(userManagementController));

// Create a new user with a pre-set password (no email required — use until SES is live)
router.post('/users', adminOnly, userManagementController.createUser.bind(userManagementController));

// Invite a new user via email (requires SES)
router.post('/users/invite', adminOnly, userManagementController.inviteUser.bind(userManagementController));

// Update a user's name / role
router.patch('/users/:id', adminOnly, userManagementController.updateUser.bind(userManagementController));

// Deactivate a user (soft delete)
router.post('/users/:id/deactivate', adminOnly, userManagementController.deactivateUser.bind(userManagementController));

// Reactivate a user
router.post('/users/:id/activate', adminOnly, userManagementController.activateUser.bind(userManagementController));

// Admin-triggered password reset email
router.post('/users/:id/reset-password', adminOnly, userManagementController.adminSendResetEmail.bind(userManagementController));

module.exports = router;
