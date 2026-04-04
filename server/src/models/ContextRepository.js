const BaseRepository = require('./BaseRepository');

class ContextRepository extends BaseRepository {
  constructor() {
    super('context-information');
  }
}

module.exports = new ContextRepository();
