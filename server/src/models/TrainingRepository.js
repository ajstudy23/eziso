const BaseRepository = require('./BaseRepository');

class TrainingRepository extends BaseRepository {
  constructor() {
    super('training-records');
  }

  async getMatrix(companyId) {
    const { ddbDocClient, getTableName } = require('../config/dynamodb');
    const { GetCommand } = require('@aws-sdk/lib-dynamodb');

    try {
      const result = await ddbDocClient.send(
        new GetCommand({
          TableName: getTableName('training-matrix'),
          Key: { company_id: companyId },
        })
      );

      return result.Item || null;
    } catch (error) {
      this.logger.error({ error, companyId }, 'Error fetching training matrix');
      throw error;
    }
  }
}

module.exports = new TrainingRepository();
