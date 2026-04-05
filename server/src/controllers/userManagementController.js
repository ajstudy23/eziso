const userManagementService = require('../services/users/userManagementService');
const ApiResponse = require('../utils/response');

/**
 * User Management Controller
 * Handles HTTP layer for admin user management and auth profile endpoints.
 */
class UserManagementController {
  // ─── Admin endpoints ──────────────────────────────────────────────────

  async listUsers(req, res, next) {
    try {
      const { companyId } = req.user;
      const users = await userManagementService.listUsers(companyId);
      return ApiResponse.success(res, users);
    } catch (error) {
      next(error);
    }
  }

  async inviteUser(req, res, next) {
    try {
      const { companyId } = req.user;
      const user = await userManagementService.inviteUser(companyId, req.body);
      return ApiResponse.success(res, user, 201);
    } catch (error) {
      next(error);
    }
  }

  async createUser(req, res, next) {
    try {
      const { companyId } = req.user;
      const user = await userManagementService.createUserWithPassword(companyId, req.body);
      return ApiResponse.success(res, user, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateUser(req, res, next) {
    try {
      const { companyId, userId: requestingUserId } = req.user;
      const { id } = req.params;
      const user = await userManagementService.updateUser(id, companyId, requestingUserId, req.body);
      return ApiResponse.success(res, user);
    } catch (error) {
      next(error);
    }
  }

  async deactivateUser(req, res, next) {
    try {
      const { companyId, userId: requestingUserId } = req.user;
      const { id } = req.params;
      await userManagementService.deactivateUser(id, companyId, requestingUserId);
      return ApiResponse.success(res, { message: 'User deactivated' });
    } catch (error) {
      next(error);
    }
  }

  async activateUser(req, res, next) {
    try {
      const { companyId } = req.user;
      const { id } = req.params;
      await userManagementService.activateUser(id, companyId);
      return ApiResponse.success(res, { message: 'User activated' });
    } catch (error) {
      next(error);
    }
  }

  async adminSendResetEmail(req, res, next) {
    try {
      const { companyId } = req.user;
      const { id } = req.params;
      await userManagementService.adminSendResetEmail(id, companyId);
      return ApiResponse.success(res, { message: 'Password reset email sent' });
    } catch (error) {
      next(error);
    }
  }

  // ─── Public endpoints (no auth required) ─────────────────────────────

  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      // Always succeed — never reveal whether the email exists
      await userManagementService.forgotPassword(email);
      return ApiResponse.success(res, { message: 'If that email is registered, a reset link has been sent' });
    } catch (error) {
      next(error);
    }
  }

  async resetPassword(req, res, next) {
    try {
      const { token, password } = req.body;
      await userManagementService.resetPassword(token, password);
      return ApiResponse.success(res, { message: 'Password reset successfully' });
    } catch (error) {
      next(error);
    }
  }

  async acceptInvite(req, res, next) {
    try {
      const { token, password } = req.body;
      await userManagementService.acceptInvite(token, password);
      return ApiResponse.success(res, { message: 'Account activated. You can now log in.' });
    } catch (error) {
      next(error);
    }
  }

  async validateToken(req, res, next) {
    try {
      const { token, type } = req.query;
      await userManagementService.validateToken(token, type);
      return ApiResponse.success(res, { valid: true });
    } catch (error) {
      next(error);
    }
  }

  // ─── Authenticated: own profile ───────────────────────────────────────

  async getProfile(req, res, next) {
    try {
      const { userId } = req.user;
      const user = await userManagementService.getProfile(userId);
      return ApiResponse.success(res, user);
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const { userId, companyId } = req.user;
      const user = await userManagementService.updateProfile(userId, companyId, req.body);
      return ApiResponse.success(res, user);
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req, res, next) {
    try {
      const { userId } = req.user;
      const { currentPassword, newPassword } = req.body;
      await userManagementService.changePassword(userId, currentPassword, newPassword);
      return ApiResponse.success(res, { message: 'Password changed successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UserManagementController();
