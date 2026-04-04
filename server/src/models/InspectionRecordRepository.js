const BaseRepository = require('./BaseRepository');

class InspectionRecordRepository extends BaseRepository {
  constructor() {
    super('inspection-records');
  }

  async getByOrder(orderId, companyId) {
    return this.queryByCompanyId(companyId, {
      filterExpression: 'order_id = :order_id',
      expressionAttributeValues: { ':order_id': orderId },
    });
  }
}

module.exports = new InspectionRecordRepository();
