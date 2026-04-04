const BaseRepository = require('./BaseRepository');

class CustomerFeedbackRepository extends BaseRepository {
  constructor() {
    super('customer-feedback');
  }
}

module.exports = new CustomerFeedbackRepository();
