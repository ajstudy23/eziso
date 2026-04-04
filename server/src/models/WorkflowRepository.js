const BaseRepository = require('./BaseRepository');
const { QueryCommand } = require('@aws-sdk/lib-dynamodb');
const { ddbDocClient, getTableName } = require('../config/dynamodb');

class WorkflowRepository extends BaseRepository {
  constructor() {
    super('workflows');
  }

  async getSteps(workflowId, companyId) {
    try {
      const result = await ddbDocClient.send(
        new QueryCommand({
          TableName: getTableName('workflow-steps'),
          IndexName: 'CompanyIndex',
          KeyConditionExpression: 'company_id = :company_id',
          FilterExpression: 'workflow_id = :workflow_id',
          ExpressionAttributeValues: {
            ':company_id': companyId,
            ':workflow_id': workflowId,
          },
        })
      );

      return result.Items || [];
    } catch (error) {
      this.logger.error({ error, workflowId, companyId }, 'Error fetching workflow steps');
      throw error;
    }
  }
}

module.exports = new WorkflowRepository();
