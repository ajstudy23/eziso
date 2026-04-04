const BaseRepository = require('./BaseRepository');

class OrderStepRecordRepository extends BaseRepository {
  constructor() {
    super('order-step-records');
  }
}

module.exports = new OrderStepRecordRepository();
