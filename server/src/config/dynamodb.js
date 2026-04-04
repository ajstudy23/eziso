const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient } = require('@aws-sdk/lib-dynamodb');

const isDev = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;

const TABLE_PREFIX = process.env.DYNAMODB_TABLE_PREFIX || (isDev ? 'eziso-dev' : 'eziso-prod');
const AWS_REGION = process.env.AWS_REGION || 'eu-west-2';

// Build client config — point to DynamoDB Local when running in development
const clientConfig = { region: AWS_REGION };
if (isDev) {
  clientConfig.endpoint = process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000';
  clientConfig.credentials = { accessKeyId: 'local', secretAccessKey: 'local' };
}

const client = new DynamoDBClient(clientConfig);

// Create Document client with best practices
const ddbDocClient = DynamoDBDocumentClient.from(client, {
  marshallOptions: {
    removeUndefinedValues: true,
    convertEmptyValues: false,
    convertClassInstanceToMap: true,
  },
  unmarshallOptions: {
    wrapNumbers: false,
  },
});

// Helper to get full table name
const getTableName = (tableName) => {
  return `${TABLE_PREFIX}-${tableName}`;
};

module.exports = {
  ddbDocClient,
  getTableName,
  TABLE_PREFIX,
};
