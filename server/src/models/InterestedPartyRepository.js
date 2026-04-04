const BaseRepository = require('./BaseRepository');

class InterestedPartyRepository extends BaseRepository {
  constructor() {
    super('interested-parties');
  }
}

module.exports = new InterestedPartyRepository();
