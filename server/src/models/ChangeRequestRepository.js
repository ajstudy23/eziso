const BaseRepository = require('./BaseRepository');

class ChangeRequestRepository extends BaseRepository {
  constructor() {
    super('change-requests');
  }
}

module.exports = new ChangeRequestRepository();
