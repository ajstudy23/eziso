const BaseRepository = require('./BaseRepository');

class CorrectiveActionRepository extends BaseRepository {
  constructor() {
    super('corrective-actions');
  }
}

module.exports = new CorrectiveActionRepository();
