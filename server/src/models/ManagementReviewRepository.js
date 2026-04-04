const BaseRepository = require('./BaseRepository');

class ManagementReviewRepository extends BaseRepository {
  constructor() {
    super('management-reviews');
  }
}

module.exports = new ManagementReviewRepository();
