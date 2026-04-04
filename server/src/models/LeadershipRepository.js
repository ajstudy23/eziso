const BaseRepository = require('./BaseRepository');

class LeadershipRepository extends BaseRepository {
  constructor() {
    super('leadership-information');
  }
}

module.exports = new LeadershipRepository();
