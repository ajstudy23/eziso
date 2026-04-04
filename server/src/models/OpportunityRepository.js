const BaseRepository = require('./BaseRepository');

class OpportunityRepository extends BaseRepository {
  constructor() {
    super('opportunities');
  }
}

module.exports = new OpportunityRepository();
