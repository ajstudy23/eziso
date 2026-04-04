const {
  GetCommand,
  PutCommand,
  UpdateCommand,
  DeleteCommand,
  QueryCommand,
  ScanCommand
} = require('@aws-sdk/lib-dynamodb');
const { ddbDocClient, getTableName } = require('../config/dynamodb');
const { DatabaseError, NotFoundError } = require('../utils/errors');
const logger = require('../config/logger');
const crypto = require('crypto');

/**
 * Base Repository Pattern for DynamoDB
 * Provides common CRUD operations
 */
class BaseRepository {
  constructor(tableName) {
    this.tableName = getTableName(tableName);
    this.logger = logger.child({ repository: this.constructor.name });
  }

  /**
   * Generate UUID v4
   */
  generateId() {
    return crypto.randomUUID();
  }

  /**
   * Get item by primary key
   */
  async getById(id) {
    try {
      const command = new GetCommand({
        TableName: this.tableName,
        Key: { id },
      });

      const response = await ddbDocClient.send(command);
      return response.Item || null;
    } catch (error) {
      this.logger.error({ error, id }, 'Error getting item by ID');
      throw new DatabaseError('Failed to retrieve item', error);
    }
  }

  /**
   * Get item by company_id (for single-record-per-company tables)
   */
  async getByCompanyId(companyId) {
    try {
      const command = new GetCommand({
        TableName: this.tableName,
        Key: { company_id: companyId },
      });

      const response = await ddbDocClient.send(command);
      return response.Item || null;
    } catch (error) {
      this.logger.error({ error, companyId }, 'Error getting item by company ID');
      throw new DatabaseError('Failed to retrieve item', error);
    }
  }

  /**
   * Query items by company_id using GSI
   */
  async queryByCompanyId(companyId, options = {}) {
    try {
      const { limit = 50, nextToken, filterExpression, expressionAttributeValues = {} } = options;

      const params = {
        TableName: this.tableName,
        IndexName: 'CompanyIndex',
        KeyConditionExpression: 'company_id = :company_id',
        ExpressionAttributeValues: {
          ':company_id': companyId,
          ...expressionAttributeValues,
        },
        Limit: limit,
      };

      if (nextToken) {
        params.ExclusiveStartKey = JSON.parse(Buffer.from(nextToken, 'base64').toString());
      }

      if (filterExpression) {
        params.FilterExpression = filterExpression;
      }

      const response = await ddbDocClient.send(new QueryCommand(params));

      return {
        items: response.Items || [],
        nextToken: response.LastEvaluatedKey
          ? Buffer.from(JSON.stringify(response.LastEvaluatedKey)).toString('base64')
          : null,
      };
    } catch (error) {
      this.logger.error({ error, companyId }, 'Error querying items by company ID');
      throw new DatabaseError('Failed to query items', error);
    }
  }

  /**
   * Create new item.
   * Supports two calling conventions:
   *   create(item)              — item object that already contains company_id
   *   create(companyId, data)   — separate companyId + data (used by most services)
   */
  async create(itemOrCompanyId, dataOrOptions = {}) {
    let item, options;
    if (typeof itemOrCompanyId === 'string' && typeof dataOrOptions === 'object' && !dataOrOptions.skipId) {
      // Called as create(companyId, data)
      item = { company_id: itemOrCompanyId, ...dataOrOptions };
      options = {};
    } else {
      item = itemOrCompanyId;
      options = dataOrOptions;
    }

    try {
      const { skipId = false } = options;
      const now = new Date().toISOString();

      const newItem = {
        ...(skipId ? {} : { id: this.generateId() }),
        ...item,
        created_at: now,
        updated_at: now,
      };

      const command = new PutCommand({
        TableName: this.tableName,
        Item: newItem,
        ConditionExpression: skipId
          ? 'attribute_not_exists(company_id)'
          : 'attribute_not_exists(id)',
      });

      await ddbDocClient.send(command);

      this.logger.info({ item: newItem }, 'Item created');
      return newItem;
    } catch (error) {
      if (error.name === 'ConditionalCheckFailedException') {
        throw new DatabaseError('Item already exists');
      }
      this.logger.error({ error, item }, 'Error creating item');
      throw new DatabaseError('Failed to create item', error);
    }
  }

  /**
   * Update item by ID.
   * Supports two calling conventions:
   *   update(id, updates)           — updates object directly
   *   update(id, companyId, data)   — separate companyId (ignored, id is authoritative) + data
   */
  async update(id, updatesOrCompanyId, dataIfThreeArgs) {
    const updates = (typeof updatesOrCompanyId === 'string' && dataIfThreeArgs !== undefined)
      ? dataIfThreeArgs
      : updatesOrCompanyId;

    /* original implementation below */
    return this._update(id, updates);
  }

  async _update(id, updates) {
    try {
      const now = new Date().toISOString();
      const updateData = { ...updates, updated_at: now };

      // Build update expression
      const updateExpressionParts = [];
      const expressionAttributeNames = {};
      const expressionAttributeValues = {};

      Object.keys(updateData).forEach((key, index) => {
        updateExpressionParts.push(`#field${index} = :value${index}`);
        expressionAttributeNames[`#field${index}`] = key;
        expressionAttributeValues[`:value${index}`] = updateData[key];
      });

      const command = new UpdateCommand({
        TableName: this.tableName,
        Key: { id },
        UpdateExpression: `SET ${updateExpressionParts.join(', ')}`,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ConditionExpression: 'attribute_exists(id)',
        ReturnValues: 'ALL_NEW',
      });

      const response = await ddbDocClient.send(command);

      this.logger.info({ id, updates }, 'Item updated');
      return response.Attributes;
    } catch (error) {
      if (error.name === 'ConditionalCheckFailedException') {
        throw new NotFoundError('Item', id);
      }
      this.logger.error({ error, id, updates }, 'Error updating item');
      throw new DatabaseError('Failed to update item', error);
    }
  }

  /**
   * Update item by company_id
   */
  async updateByCompanyId(companyId, updates) {
    try {
      const now = new Date().toISOString();
      const updateData = { ...updates, updated_at: now };

      const updateExpressionParts = [];
      const expressionAttributeNames = {};
      const expressionAttributeValues = {};

      Object.keys(updateData).forEach((key, index) => {
        updateExpressionParts.push(`#field${index} = :value${index}`);
        expressionAttributeNames[`#field${index}`] = key;
        expressionAttributeValues[`:value${index}`] = updateData[key];
      });

      const command = new UpdateCommand({
        TableName: this.tableName,
        Key: { company_id: companyId },
        UpdateExpression: `SET ${updateExpressionParts.join(', ')}`,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ReturnValues: 'ALL_NEW',
      });

      const response = await ddbDocClient.send(command);

      this.logger.info({ companyId, updates }, 'Item updated by company ID');
      return response.Attributes;
    } catch (error) {
      this.logger.error({ error, companyId, updates }, 'Error updating item by company ID');
      throw new DatabaseError('Failed to update item', error);
    }
  }

  /**
   * Upsert (update or insert) by company_id
   */
  async upsertByCompanyId(companyId, data) {
    try {
      const now = new Date().toISOString();
      const item = {
        company_id: companyId,
        ...data,
        updated_at: now,
      };

      // Try to get existing item
      const existing = await this.getByCompanyId(companyId);

      if (!existing) {
        item.created_at = now;
      }

      const command = new PutCommand({
        TableName: this.tableName,
        Item: item,
      });

      await ddbDocClient.send(command);

      this.logger.info({ companyId, isNew: !existing }, 'Item upserted');
      return item;
    } catch (error) {
      this.logger.error({ error, companyId, data }, 'Error upserting item');
      throw new DatabaseError('Failed to upsert item', error);
    }
  }

  /**
   * Delete item by ID.
   * If companyId is provided, enforces ownership at the database level via ConditionExpression.
   */
  async delete(id, companyId) {
    try {
      const params = {
        TableName: this.tableName,
        Key: { id },
        ReturnValues: 'ALL_OLD',
      };

      if (companyId) {
        params.ConditionExpression = 'attribute_exists(id) AND company_id = :cid';
        params.ExpressionAttributeValues = { ':cid': companyId };
      } else {
        params.ConditionExpression = 'attribute_exists(id)';
      }

      const response = await ddbDocClient.send(new DeleteCommand(params));

      this.logger.info({ id }, 'Item deleted');
      return response.Attributes;
    } catch (error) {
      if (error.name === 'ConditionalCheckFailedException') {
        throw new NotFoundError('Item', id);
      }
      this.logger.error({ error, id }, 'Error deleting item');
      throw new DatabaseError('Failed to delete item', error);
    }
  }

  /**
   * Scan table (use sparingly!)
   */
  async scan(options = {}) {
    try {
      const { limit = 50, nextToken } = options;

      const params = {
        TableName: this.tableName,
        Limit: limit,
      };

      if (nextToken) {
        params.ExclusiveStartKey = JSON.parse(Buffer.from(nextToken, 'base64').toString());
      }

      const response = await ddbDocClient.send(new ScanCommand(params));

      return {
        items: response.Items || [],
        nextToken: response.LastEvaluatedKey
          ? Buffer.from(JSON.stringify(response.LastEvaluatedKey)).toString('base64')
          : null,
      };
    } catch (error) {
      this.logger.error({ error }, 'Error scanning table');
      throw new DatabaseError('Failed to scan table', error);
    }
  }
}

module.exports = BaseRepository;
