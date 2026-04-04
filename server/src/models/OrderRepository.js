const BaseRepository = require('./BaseRepository');

class OrderRepository extends BaseRepository {
  constructor() {
    super('orders');
  }

  async updateStepRecord(orderId, stepRecordId, updates) {
    const { UpdateCommand } = require('@aws-sdk/lib-dynamodb');
    const { ddbDocClient, getTableName } = require('../config/dynamodb');

    try {
      const result = await ddbDocClient.send(
        new UpdateCommand({
          TableName: getTableName('order-step-records'),
          Key: { id: stepRecordId },
          UpdateExpression: 'set #status = :status, updated_at = :updated_at',
          ExpressionAttributeNames: {
            '#status': 'status',
          },
          ExpressionAttributeValues: {
            ':status': updates.status,
            ':updated_at': new Date().toISOString(),
          },
          ReturnValues: 'ALL_NEW',
        })
      );

      return result.Attributes;
    } catch (error) {
      this.logger.error({ error, orderId, stepRecordId }, 'Error updating step record');
      throw error;
    }
  }
}

module.exports = new OrderRepository();
