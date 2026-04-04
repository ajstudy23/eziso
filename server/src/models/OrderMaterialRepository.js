const BaseRepository = require('./BaseRepository');

class OrderMaterialRepository extends BaseRepository {
  constructor() {
    super('order-materials');
  }
}

module.exports = new OrderMaterialRepository();
