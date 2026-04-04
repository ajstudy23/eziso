const { AppError } = require('../utils/errors');
const ApiResponse = require('../utils/response');
const logger = require('../config/logger');

/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  // Log error
  if (err.isOperational) {
    logger.warn(
      {
        err,
        requestId: req.requestId,
        path: req.path,
        method: req.method,
        userId: req.user?.userId,
        companyId: req.user?.companyId,
      },
      'Operational error occurred'
    );
  } else {
    logger.error(
      {
        err,
        requestId: req.requestId,
        path: req.path,
        method: req.method,
        userId: req.user?.userId,
        companyId: req.user?.companyId,
      },
      'Unexpected error occurred'
    );
  }

  // Send error response
  if (err instanceof AppError) {
    return ApiResponse.error(res, err, req.requestId);
  }

  // Handle unexpected errors
  const unexpectedError = new AppError('An unexpected error occurred', 500, false);
  return ApiResponse.error(res, unexpectedError, req.requestId);
};

/**
 * 404 handler
 */
const notFoundHandler = (req, res) => {
  const error = new AppError(`Route not found: ${req.method} ${req.path}`, 404);
  return ApiResponse.error(res, error, req.requestId);
};

module.exports = {
  errorHandler,
  notFoundHandler,
};
