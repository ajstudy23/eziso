const BaseRepository = require('./BaseRepository');

class ActionRepository extends BaseRepository {
  constructor() {
    super('actions');
  }
}

module.exports = new ActionRepository();
