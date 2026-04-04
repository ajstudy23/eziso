const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const requestContext = require('./middleware/requestContext');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const v1Routes = require('./routes/v1');
const logger = require('./config/logger');

/**
 * Create Express application
 */
function createApp() {
  const app = express();

  // Trust proxy for correct IP addresses behind ALB/CloudFront
  app.set('trust proxy', true);

  // Security middleware
  app.use(helmet({
    contentSecurityPolicy: false, // Disable for API
    crossOriginEmbedderPolicy: false,
  }));

  // CORS configuration
  const isDev = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;

  const allowedOrigins = [
    'https://d2ljubskzocxbb.cloudfront.net',
    process.env.FRONTEND_URL,
  ].filter(Boolean);

  app.use(cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or Postman)
      if (!origin) return callback(null, true);

      // In development, allow any localhost origin regardless of port
      if (isDev && /^http:\/\/localhost(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }

      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        logger.warn({ origin }, 'CORS request from unauthorized origin');
        callback(null, false);
      }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH', 'HEAD'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
    credentials: true,
    preflightContinue: false,
    optionsSuccessStatus: 204,
  }));

  // Body parsing middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Request context middleware (adds request ID and logger)
  app.use(requestContext);

  // API routes
  app.use('/api/v1', v1Routes);

  // Root endpoint
  app.get('/', (req, res) => {
    res.json({
      success: true,
      message: 'EZISO API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    });
  });

  // 404 handler
  app.use(notFoundHandler);

  // Error handler (must be last)
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
