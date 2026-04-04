const BaseRepository = require('./BaseRepository');

class EquipmentRepository extends BaseRepository {
  constructor() {
    super('equipment');
  }

  async getCalibrations(equipmentId, companyId) {
    const { QueryCommand } = require('@aws-sdk/lib-dynamodb');
    const { ddbDocClient, getTableName } = require('../config/dynamodb');

    try {
      const result = await ddbDocClient.send(
        new QueryCommand({
          TableName: getTableName('calibration-records'),
          IndexName: 'CompanyIndex',
          KeyConditionExpression: 'company_id = :company_id',
          FilterExpression: 'equipment_id = :equipment_id',
          ExpressionAttributeValues: {
            ':company_id': companyId,
            ':equipment_id': equipmentId,
          },
        })
      );

      return result.Items || [];
    } catch (error) {
      this.logger.error({ error, equipmentId, companyId }, 'Error fetching calibrations');
      throw error;
    }
  }
}

module.exports = new EquipmentRepository();
