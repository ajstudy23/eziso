const BaseRepository = require('./BaseRepository');

class MaterialBatchRepository extends BaseRepository {
  constructor() {
    super('material-batches');
  }
}

module.exports = new MaterialBatchRepository();
