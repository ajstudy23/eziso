const BaseRepository = require('./BaseRepository');

class TrainingMatrixRepository extends BaseRepository {
  constructor() {
    super('training-matrix');
  }
}

module.exports = new TrainingMatrixRepository();
