const authService = require('../services/auth/authService');
const ApiResponse = require('../utils/response');
const logger = require('../config/logger');

/**
 * Authentication Controller
 * Handles HTTP requests for authentication endpoints
 */
class AuthController {
  /**
   * Register new company and admin user
   * POST /api/v1/auth/register
   */
  async register(req, res, next) {
    try {
      const result = await authService.register(req.body);

      logger.info(
        {
          userId: result.user.id,
          companyId: result.user.companyId,
          email: result.user.email,
        },
        'User registration successful'
      );

      return ApiResponse.success(res, result, 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Login user
   * POST /api/v1/auth/login
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);

      logger.info(
        {
          userId: result.user.id,
          email: result.user.email,
        },
        'User login successful'
      );

      return ApiResponse.success(res, result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get current user
   * GET /api/v1/auth/me
   */
  async getCurrentUser(req, res, next) {
    try {
      // User info is already in req.user from auth middleware
      const { userId, email, companyId, role } = req.user;

      return ApiResponse.success(res, {
        id: userId,
        email,
        companyId,
        role,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
