// DynamoDB database wrapper that mimics SQLite interface
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
  DeleteCommand,
  QueryCommand,
  ScanCommand
} = require('@aws-sdk/lib-dynamodb');
const crypto = require('crypto');

// Generate UUID v4 using crypto module (compatible with CommonJS)
function uuidv4() {
  return crypto.randomUUID();
}

const TABLE_PREFIX = process.env.DYNAMODB_TABLE_PREFIX || 'eziso-prod';

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || 'eu-west-2'
});

const ddbDocClient = DynamoDBDocumentClient.from(client, {
  marshallOptions: {
    removeUndefinedValues: true,
    convertEmptyValues: false
  }
});

// Helper to extract table name from SQL
function getTableName(sql) {
  const match = sql.match(/(?:FROM|INTO|UPDATE)\s+`?(\w+)`?/i);
  if (!match) return null;

  const tableName = match[1];
  // Convert underscores to hyphens for DynamoDB table names
  return `${TABLE_PREFIX}-${tableName.replace(/_/g, '-')}`;
}

// Helper to parse WHERE clause
function parseWhere(sql, params) {
  const where = {};
  const whereMatch = sql.match(/WHERE\s+(.+?)(?:ORDER BY|LIMIT|$)/i);

  if (whereMatch) {
    const conditions = whereMatch[1].trim();
    // Simple parsing for id = ? or company_id = ?
    const idMatch = conditions.match(/id\s*=\s*\?/i);
    const companyMatch = conditions.match(/company_id\s*=\s*\?/i);

    let paramIndex = 0;
    if (companyMatch) {
      where.company_id = params[paramIndex++];
    }
    if (idMatch) {
      where.id = params[paramIndex];
    }
  }

  return where;
}

// DynamoDB wrapper with SQLite-like interface
const db = {
  // Get single row
  get(sql, params, callback) {
    const tableName = getTableName(sql);
    const where = parseWhere(sql, params);

    if (!where.id) {
      // Need to query by company_id first
      this.all(sql, params, (err, rows) => {
        if (err) return callback(err);
        callback(null, rows && rows.length > 0 ? rows[0] : null);
      });
      return;
    }

    ddbDocClient.send(new GetCommand({
      TableName: tableName,
      Key: { id: where.id }
    }))
    .then(result => callback(null, result.Item || null))
    .catch(err => callback(err));
  },

  // Get all rows
  all(sql, params, callback) {
    const tableName = getTableName(sql);
    const where = parseWhere(sql, params);

    let command;
    if (where.company_id && where.id) {
      // Get by both company_id and id (use company_id as primary if table uses it)
      command = new GetCommand({
        TableName: tableName,
        Key: { company_id: where.company_id, id: where.id }
      });
    } else if (where.company_id) {
      // Try to get by company_id as primary key first
      // This handles tables like company_info, qms_scope, quality_policy
      ddbDocClient.send(new GetCommand({
        TableName: tableName,
        Key: { company_id: where.company_id }
      }))
      .then(result => {
        if (result.Item) {
          callback(null, [result.Item]);
        } else {
          // Fallback to GSI query for tables with id as primary key
          return ddbDocClient.send(new QueryCommand({
            TableName: tableName,
            IndexName: 'CompanyIndex',
            KeyConditionExpression: 'company_id = :company_id',
            ExpressionAttributeValues: {
              ':company_id': where.company_id
            }
          }));
        }
      })
      .then(result => {
        if (result && result.Items) {
          callback(null, result.Items);
        }
      })
      .catch(err => {
        // If GSI doesn't exist, return empty array
        if (err.name === 'ValidationException' && err.message.includes('index')) {
          callback(null, []);
        } else {
          callback(err);
        }
      });
      return;
    } else if (where.id) {
      // Get single item
      command = new GetCommand({
        TableName: tableName,
        Key: { id: where.id }
      });
    } else {
      // Scan entire table
      command = new ScanCommand({
        TableName: tableName
      });
    }

    ddbDocClient.send(command)
    .then(result => {
      const items = result.Items || (result.Item ? [result.Item] : []);
      callback(null, items);
    })
    .catch(err => callback(err));
  },

  // Insert/Update/Delete
  run(sql, params, callback) {
    const tableName = getTableName(sql);
    const operation = sql.trim().toLowerCase().split(' ')[0];

    if (operation === 'insert') {
      // Parse column names and values
      // Handle multi-line SQL by removing newlines and extra spaces
      const normalizedSql = sql.replace(/\s+/g, ' ');
      const columnsMatch = normalizedSql.match(/\((.*?)\)\s*VALUES/i);
      if (!columnsMatch) return callback(new Error('Invalid INSERT syntax'));

      const columns = columnsMatch[1].split(',').map(c => c.trim());

      // Don't auto-generate id if company_id is the primary key
      const item = {};

      columns.forEach((col, idx) => {
        if (params[idx] !== undefined && params[idx] !== null) {
          item[col] = params[idx];
        }
      });

      // Only add id if it's not already in columns
      if (!columns.includes('company_id') && !item.id) {
        item.id = uuidv4();
      }

      item.created_at = new Date().toISOString();
      item.updated_at = new Date().toISOString();

      ddbDocClient.send(new PutCommand({
        TableName: tableName,
        Item: item
      }))
      .then(() => callback.call({ lastID: item.id || item.company_id, changes: 1 }, null))
      .catch(err => callback(err));

    } else if (operation === 'update') {
      // Parse SET clause - normalize SQL for multi-line queries
      const normalizedSql = sql.replace(/\s+/g, ' ');
      const setMatch = normalizedSql.match(/SET\s+(.+?)\s+WHERE/i);
      const where = parseWhere(normalizedSql, params);

      if (!setMatch || (!where.id && !where.company_id)) {
        return callback(new Error('Invalid UPDATE syntax'));
      }

      const setPart = setMatch[1];
      const assignments = setPart.split(',').map(s => s.trim());

      const updates = {};
      let paramIdx = 0;

      assignments.forEach(assignment => {
        const [col] = assignment.split('=').map(s => s.trim());
        // Skip CURRENT_TIMESTAMP and other SQL functions
        if (col && !assignment.includes('CURRENT_TIMESTAMP')) {
          if (params[paramIdx] !== undefined) {
            updates[col] = params[paramIdx++];
          }
        }
      });

      updates.updated_at = new Date().toISOString();

      const updateExpr = 'SET ' + Object.keys(updates).map((k, i) => `#k${i} = :v${i}`).join(', ');
      const exprAttrNames = {};
      const exprAttrValues = {};

      Object.keys(updates).forEach((k, i) => {
        exprAttrNames[`#k${i}`] = k;
        exprAttrValues[`:v${i}`] = updates[k];
      });

      // Determine the primary key
      const key = where.company_id ? { company_id: where.company_id } : { id: where.id };

      ddbDocClient.send(new UpdateCommand({
        TableName: tableName,
        Key: key,
        UpdateExpression: updateExpr,
        ExpressionAttributeNames: exprAttrNames,
        ExpressionAttributeValues: exprAttrValues
      }))
      .then(() => callback.call({ changes: 1 }, null))
      .catch(err => callback(err));

    } else if (operation === 'delete') {
      const where = parseWhere(sql, params);

      if (!where.id) {
        return callback(new Error('DELETE requires id'));
      }

      ddbDocClient.send(new DeleteCommand({
        TableName: tableName,
        Key: { id: where.id }
      }))
      .then(() => callback.call({ changes: 1 }, null))
      .catch(err => callback(err));
    }
  }
};

module.exports = db;
