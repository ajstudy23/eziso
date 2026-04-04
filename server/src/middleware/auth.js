const jwt = require('jsonwebtoken');
const { UnauthorizedError } = require('../utils/errors');
const ApiResponse = require('../utils/response');
const logger = require('../config/logger');

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required in production. Generate one with: openssl rand -base64 32');
}

const JWT_SECRET = process.env.JWT_SECRET || 'eziso-dev-secret-key';

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('No token provided');
    }

    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.verify(token, JWT_SECRET);

      // Attach user info to request
      req.user = {
        userId: decoded.userId,
        companyId: decoded.companyId,
        role: decoded.role,
        email: decoded.email,
      };

      next();
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        throw new UnauthorizedError('Token expired');
      } else if (jwtError.name === 'JsonWebTokenError') {
        throw new UnauthorizedError('Invalid token');
      }
      throw jwtError;
    }
  } catch (error) {
    logger.warn({ error: error.message }, 'Authentication failed');
    return ApiResponse.error(res, error, req.requestId);
  }
};

/**
 * Role-based authorization middleware
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse.error(
        res,
        new UnauthorizedError('Not authenticated'),
        req.requestId
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return ApiResponse.error(
        res,
        new UnauthorizedError('Insufficient permissions'),
        req.requestId
      );
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorize,
};
