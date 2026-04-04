const crypto = require('crypto');
const logger = require('../config/logger');

/**
 * Request context middleware
 * Adds request ID and logging context
 */
const requestContext = (req, res, next) => {
  // Generate or extract request ID
  req.requestId = req.headers['x-request-id'] || crypto.randomUUID();

  // Attach logger with request context
  req.logger = logger.child({
    requestId: req.requestId,
    method: req.method,
    path: req.path,
  });

  // Log incoming request
  req.logger.info(
    {
      headers: req.headers,
      query: req.query,
      ip: req.ip,
    },
    'Incoming request'
  );

  // Track response time
  const startTime = Date.now();

  // Log response
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    req.logger.info(
      {
        statusCode: res.statusCode,
        duration,
      },
      'Request completed'
    );
  });

  next();
};

module.exports = requestContext;
