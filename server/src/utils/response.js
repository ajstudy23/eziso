/**
 * Standardized API response helpers
 */

class ApiResponse {
  static success(res, data, statusCode = 200, meta = null) {
    const response = {
      success: true,
      data,
    };

    if (meta) {
      response.meta = meta;
    }

    return res.status(statusCode).json(response);
  }

  static created(res, data, meta = null) {
    return this.success(res, data, 201, meta);
  }

  static error(res, error, requestId = null) {
    const statusCode = error.statusCode || 500;

    const response = {
      success: false,
      error: {
        message: error.message || 'An error occurred',
        ...(error.details && { details: error.details }),
        ...(requestId && { requestId }),
      },
    };

    // Don't expose stack traces in production
    if (process.env.NODE_ENV !== 'production' && error.stack) {
      response.error.stack = error.stack;
    }

    return res.status(statusCode).json(response);
  }

  static paginated(res, items, pagination) {
    return this.success(res, items, 200, {
      pagination: {
        limit: pagination.limit,
        ...(pagination.nextToken && { nextToken: pagination.nextToken }),
        hasMore: !!pagination.nextToken,
      },
    });
  }
}

module.exports = ApiResponse;
