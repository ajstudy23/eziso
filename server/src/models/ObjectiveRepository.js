const BaseRepository = require('./BaseRepository');

class ObjectiveRepository extends BaseRepository {
  constructor() {
    super('objectives');
  }
}

module.exports = new ObjectiveRepository();
