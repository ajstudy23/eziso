const BaseRepository = require('./BaseRepository');

class ScarRepository extends BaseRepository {
  constructor() {
    super('scars');
  }

  async getBySupplier(supplierId, companyId) {
    return this.queryByCompanyId(companyId, {
      filterExpression: 'supplier_id = :supplier_id',
      expressionAttributeValues: { ':supplier_id': supplierId },
    });
  }
}

module.exports = new ScarRepository();
