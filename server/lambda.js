// AWS Lambda handler wrapper for Express app
const serverless = require('serverless-http');
const createApp = require('./src/app');
const logger = require('./src/config/logger');

// Create Express app instance
const app = createApp();

// Wrap Express app for Lambda with proper configuration
const handler = serverless(app, {
  basePath: '/prod', // Strip the API Gateway stage from the path
  binary: ['image/*', 'application/pdf', 'application/vnd.openxmlformats*'],
  request: (request, event, context) => {
    // Pass through API Gateway event info
    request.context = context;
    request.event = event;
  }
});

module.exports.handler = async (event, context) => {
  // Log incoming request
  logger.info({
    requestId: event.requestContext?.requestId,
    method: event.requestContext?.http?.method || event.httpMethod,
    path: event.requestContext?.http?.path || event.path,
  }, 'Lambda invocation');

  // Get origin from request
  const origin = event.headers?.origin || event.headers?.Origin;
  const allowedOrigins = [
    'https://d2ljubskzocxbb.cloudfront.net',
    'http://localhost:5173',
    'http://localhost:3000'
  ];

  const corsOrigin = allowedOrigins.includes(origin) ? origin : allowedOrigins[0];

  // HTTP API uses requestContext.http.method, REST API uses httpMethod
  const httpMethod = event.requestContext?.http?.method || event.httpMethod;

  // Handle OPTIONS requests explicitly for CORS
  if (httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': corsOrigin,
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS, PATCH, HEAD',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, Accept',
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Max-Age': '86400'
      },
      body: ''
    };
  }

  try {
    // Process through serverless-http
    const response = await handler(event, context);

    // Ensure CORS headers are present in all responses
    response.headers = {
      ...response.headers,
      'Access-Control-Allow-Origin': corsOrigin,
      'Access-Control-Allow-Credentials': 'true'
    };

    return response;
  } catch (error) {
    logger.error({ error, event }, 'Lambda handler error');

    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': corsOrigin,
        'Access-Control-Allow-Credentials': 'true',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        success: false,
        error: {
          message: 'Internal server error',
          statusCode: 500
        }
      })
    };
  }
};
