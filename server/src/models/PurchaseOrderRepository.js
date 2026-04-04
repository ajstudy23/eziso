const BaseRepository = require('./BaseRepository');

class PurchaseOrderRepository extends BaseRepository {
  constructor() {
    super('purchase-orders');
  }
}

module.exports = new PurchaseOrderRepository();
