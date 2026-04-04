// Database abstraction layer - supports both SQLite (local) and DynamoDB (production)

// Determine environment
const isProduction = process.env.NODE_ENV === 'production' || process.env.AWS_REGION;

if (isProduction) {
  console.log('Using DynamoDB for database');
  module.exports = require('./db-dynamodb');
} else {
  console.log('Using SQLite for database');
  module.exports = require('./db-sqlite');
}
