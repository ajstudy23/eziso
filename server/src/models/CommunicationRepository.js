const BaseRepository = require('./BaseRepository');

class CommunicationRepository extends BaseRepository {
  constructor() {
    super('communications');
  }
}

module.exports = new CommunicationRepository();
