const bcrypt = require('bcryptjs');
const userRepository = require('../../models/UserRepository');
const tokenRepository = require('../../models/TokenRepository');
const { sendInviteEmail, sendPasswordResetEmail } = require('../email/sesService');
const {
  ValidationError,
  NotFoundError,
  ConflictError,
  ForbiddenError,
  UnauthorizedError,
} = require('../../utils/errors');
const logger = require('../../config/logger');
const { stripHTML, sanitizeString } = require('../../utils/sanitize');

const VALID_ROLES = ['admin', 'quality_manager', 'production', 'operator'];

class UserManagementService {
  // ─── Admin: List users ───────────────────────────────────────────────

  async listUsers(companyId) {
    const result = await userRepository.findByCompanyId(companyId, { limit: 200 });
    // Strip password hashes before returning
    return result.items.map((u) => this._safeUser(u));
  }

  // ─── Admin: Invite a new user ─────────────────────────────────────────

  async inviteUser(companyId, { email, firstName, lastName, role }) {
    const sanitizedEmail = email?.toLowerCase().trim() || '';
    const sanitizedFirst = stripHTML(firstName?.trim() || '');
    const sanitizedLast = stripHTML(lastName?.trim() || '');

    if (!sanitizedEmail) throw new ValidationError('Email is required');
    if (!sanitizedFirst) throw new ValidationError('First name is required');
    if (!sanitizedLast) throw new ValidationError('Last name is required');
    if (!VALID_ROLES.includes(role)) throw new ValidationError(`Role must be one of: ${VALID_ROLES.join(', ')}`);

    // Check email not already taken
    const existing = await userRepository.findByEmail(sanitizedEmail);
    if (existing) throw new ConflictError('Email already registered');

    // Create the user record (inactive until invite accepted)
    const user = await userRepository.createUser({
      company_id: companyId,
      email: sanitizedEmail,
      password_hash: null,
      first_name: sanitizedFirst,
      last_name: sanitizedLast,
      role,
      is_active: false,
      email_verified: false,
      failed_login_attempts: 0,
      last_login: null,
    });

    // Generate invite token (7 days)
    const token = await tokenRepository.createToken(user.id, companyId, 'invite', 7 * 24);

    // Send invite email (dev: logs to console)
    await sendInviteEmail(sanitizedEmail, sanitizedFirst, token);

    logger.info({ userId: user.id, companyId, email: sanitizedEmail, role }, 'User invited');
    return this._safeUser(user);
  }

  // ─── Admin: Create a user with a pre-set password (no email required) ─
  // Used when SES is not yet configured. Switch to inviteUser once SES is live.

  async createUserWithPassword(companyId, { email, firstName, lastName, role, password }) {
    const sanitizedEmail = email?.toLowerCase().trim() || '';
    const sanitizedFirst = stripHTML(firstName?.trim() || '');
    const sanitizedLast = stripHTML(lastName?.trim() || '');

    if (!sanitizedEmail) throw new ValidationError('Email is required');
    if (!sanitizedFirst) throw new ValidationError('First name is required');
    if (!sanitizedLast) throw new ValidationError('Last name is required');
    if (!VALID_ROLES.includes(role)) throw new ValidationError(`Role must be one of: ${VALID_ROLES.join(', ')}`);
    this._validatePasswordStrength(password);

    const existing = await userRepository.findByEmail(sanitizedEmail);
    if (existing) throw new ConflictError('Email already registered');

    const password_hash = await bcrypt.hash(password, 12);

    const user = await userRepository.createUser({
      company_id: companyId,
      email: sanitizedEmail,
      password_hash,
      first_name: sanitizedFirst,
      last_name: sanitizedLast,
      role,
      is_active: true,
      email_verified: false,
      failed_login_attempts: 0,
      last_login: null,
    });

    logger.info({ userId: user.id, companyId, email: sanitizedEmail, role }, 'User created with password by admin');
    return this._safeUser(user);
  }

  // ─── Admin: Update a user (name / role) ──────────────────────────────

  async updateUser(userId, companyId, requestingUserId, { firstName, lastName, role }) {
    const user = await this._findUserInCompany(userId, companyId);

    if (role !== undefined) {
      if (!VALID_ROLES.includes(role)) throw new ValidationError(`Role must be one of: ${VALID_ROLES.join(', ')}`);
      // Prevent an admin from demoting themselves (could lock out last admin)
      if (userId === requestingUserId && role !== 'admin') {
        throw new ForbiddenError('You cannot change your own role');
      }
      // Ensure at least one admin remains
      if (user.role === 'admin' && role !== 'admin') {
        await this._assertNotLastAdmin(companyId, userId);
      }
    }

    const updates = {};
    if (firstName !== undefined) updates.first_name = stripHTML(firstName.trim());
    if (lastName !== undefined) updates.last_name = stripHTML(lastName.trim());
    if (role !== undefined) updates.role = role;

    if (Object.keys(updates).length === 0) throw new ValidationError('No fields to update');

    const updated = await userRepository.updateUser(userId, updates);
    return this._safeUser(updated);
  }

  // ─── Admin: Deactivate a user ─────────────────────────────────────────

  async deactivateUser(userId, companyId, requestingUserId) {
    if (userId === requestingUserId) throw new ForbiddenError('You cannot deactivate your own account');
    const user = await this._findUserInCompany(userId, companyId);
    if (user.role === 'admin') await this._assertNotLastAdmin(companyId, userId);

    await userRepository.updateUser(userId, { is_active: false });
    logger.info({ userId, companyId }, 'User deactivated');
  }

  // ─── Admin: Reactivate a user ─────────────────────────────────────────

  async activateUser(userId, companyId) {
    await this._findUserInCompany(userId, companyId);
    await userRepository.updateUser(userId, { is_active: true });
    logger.info({ userId, companyId }, 'User activated');
  }

  // ─── Admin: Trigger a password reset email for any user ───────────────

  async adminSendResetEmail(userId, companyId) {
    const user = await this._findUserInCompany(userId, companyId);

    // Invalidate any previous reset tokens
    await tokenRepository.invalidatePreviousTokens(userId, 'password_reset');

    const token = await tokenRepository.createToken(userId, companyId, 'password_reset', 1);
    await sendPasswordResetEmail(user.email, user.first_name, token);
    logger.info({ userId, companyId }, 'Admin triggered password reset email');
  }

  // ─── Public: Forgot password ──────────────────────────────────────────

  async forgotPassword(email) {
    const sanitizedEmail = email?.toLowerCase().trim() || '';

    // Always return success — don't reveal whether the email exists
    const user = await userRepository.findByEmail(sanitizedEmail);
    if (!user || !user.is_active) return;

    await tokenRepository.invalidatePreviousTokens(user.id, 'password_reset');
    const token = await tokenRepository.createToken(user.id, user.company_id, 'password_reset', 1);
    await sendPasswordResetEmail(sanitizedEmail, user.first_name, token);
    logger.info({ userId: user.id }, 'Password reset email sent');
  }

  // ─── Public: Reset password via token ────────────────────────────────

  async resetPassword(tokenId, newPassword) {
    const token = await tokenRepository.findById(tokenId);
    if (!tokenRepository.isValid(token) || token.type !== 'password_reset') {
      throw new ValidationError('This reset link is invalid or has expired');
    }

    this._validatePasswordStrength(newPassword);
    const hashed = await bcrypt.hash(newPassword, 12);

    await userRepository.updateUser(token.user_id, {
      password_hash: hashed,
      failed_login_attempts: 0,
    });
    await tokenRepository.markUsed(tokenId);
    logger.info({ userId: token.user_id }, 'Password reset via token');
  }

  // ─── Public: Accept invite and set password ───────────────────────────

  async acceptInvite(tokenId, newPassword) {
    const token = await tokenRepository.findById(tokenId);
    if (!tokenRepository.isValid(token) || token.type !== 'invite') {
      throw new ValidationError('This invitation link is invalid or has expired');
    }

    this._validatePasswordStrength(newPassword);
    const hashed = await bcrypt.hash(newPassword, 12);

    await userRepository.updateUser(token.user_id, {
      password_hash: hashed,
      is_active: true,
      email_verified: true,
      failed_login_attempts: 0,
    });
    await tokenRepository.markUsed(tokenId);
    logger.info({ userId: token.user_id }, 'Invite accepted, account activated');
  }

  // ─── Authenticated: Update own profile ───────────────────────────────

  async updateProfile(userId, companyId, { firstName, lastName, email }) {
    const updates = {};

    if (firstName !== undefined) updates.first_name = stripHTML(firstName.trim());
    if (lastName !== undefined) updates.last_name = stripHTML(lastName.trim());

    if (email !== undefined) {
      const sanitizedEmail = email.toLowerCase().trim();
      const existing = await userRepository.findByEmail(sanitizedEmail);
      if (existing && existing.id !== userId) throw new ConflictError('Email already in use');
      updates.email = sanitizedEmail;
    }

    if (Object.keys(updates).length === 0) throw new ValidationError('No fields to update');

    const updated = await userRepository.updateUser(userId, updates);
    logger.info({ userId }, 'Profile updated');
    return this._safeUser(updated);
  }

  // ─── Authenticated: Change own password ──────────────────────────────

  async changePassword(userId, currentPassword, newPassword) {
    const user = await userRepository.getById(userId);
    if (!user) throw new NotFoundError('User', userId);

    if (!user.password_hash) throw new ValidationError('No password set on this account');

    const isValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValid) throw new UnauthorizedError('Current password is incorrect');

    this._validatePasswordStrength(newPassword);
    const hashed = await bcrypt.hash(newPassword, 12);
    await userRepository.updateUser(userId, { password_hash: hashed });
    logger.info({ userId }, 'Password changed');
  }

  // ─── Authenticated: Get own profile ──────────────────────────────────

  async getProfile(userId) {
    const user = await userRepository.getById(userId);
    if (!user) throw new NotFoundError('User', userId);
    return this._safeUser(user);
  }

  // ─── Validate a token (used by frontend to check before showing form) ─

  async validateToken(tokenId, expectedType) {
    const token = await tokenRepository.findById(tokenId);
    if (!tokenRepository.isValid(token) || token.type !== expectedType) {
      throw new ValidationError('This link is invalid or has expired');
    }
    return true;
  }

  // ─── Helpers ──────────────────────────────────────────────────────────

  _safeUser(user) {
    if (!user) return null;
    const { password_hash, ...safe } = user;
    return safe;
  }

  async _findUserInCompany(userId, companyId) {
    const user = await userRepository.getById(userId);
    if (!user || user.company_id !== companyId) throw new NotFoundError('User', userId);
    return user;
  }

  async _assertNotLastAdmin(companyId, excludingUserId) {
    const result = await userRepository.findByCompanyId(companyId, { limit: 200 });
    const activeAdmins = result.items.filter(
      (u) => u.role === 'admin' && u.is_active && u.id !== excludingUserId
    );
    if (activeAdmins.length === 0) {
      throw new ForbiddenError('Cannot perform this action — at least one active admin must remain');
    }
  }

  _validatePasswordStrength(password) {
    if (!password || password.length < 8) {
      throw new ValidationError('Password must be at least 8 characters');
    }
    if (password.length > 128) {
      throw new ValidationError('Password must be at most 128 characters');
    }
    if (!/[A-Z]/.test(password)) throw new ValidationError('Password must contain at least one uppercase letter');
    if (!/[a-z]/.test(password)) throw new ValidationError('Password must contain at least one lowercase letter');
    if (!/[0-9]/.test(password)) throw new ValidationError('Password must contain at least one number');
    if (!/[@$!%*?&]/.test(password)) throw new ValidationError('Password must contain at least one special character (@$!%*?&)');
  }
}

module.exports = new UserManagementService();
