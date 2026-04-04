const BaseRepository = require('./BaseRepository');

class MaterialRepository extends BaseRepository {
  constructor() {
    super('materials');
  }
}

module.exports = new MaterialRepository();
