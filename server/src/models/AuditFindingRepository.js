const BaseRepository = require('./BaseRepository');
const { DatabaseError } = require('../utils/errors');

class AuditFindingRepository extends BaseRepository {
  constructor() {
    super('audit-findings');
  }

  async queryByAuditId(auditId, options = {}) {
    const { QueryCommand } = require('@aws-sdk/lib-dynamodb');
    const { ddbDocClient } = require('../config/dynamodb');
    try {
      const { limit = 50, nextToken } = options;

      const params = {
        TableName: this.tableName,
        IndexName: 'AuditIndex',
        KeyConditionExpression: 'audit_id = :audit_id',
        ExpressionAttributeValues: {
          ':audit_id': auditId,
        },
        Limit: limit,
      };

      if (nextToken) {
        params.ExclusiveStartKey = JSON.parse(Buffer.from(nextToken, 'base64').toString());
      }

      const response = await ddbDocClient.send(new QueryCommand(params));

      return {
        items: response.Items || [],
        nextToken: response.LastEvaluatedKey
          ? Buffer.from(JSON.stringify(response.LastEvaluatedKey)).toString('base64')
          : null,
      };
    } catch (error) {
      this.logger.error({ error, auditId }, 'Error querying findings by audit ID');
      throw new DatabaseError('Failed to query findings', error);
    }
  }
}

module.exports = new AuditFindingRepository();
