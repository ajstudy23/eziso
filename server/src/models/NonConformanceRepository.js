const BaseRepository = require('./BaseRepository');

class NonConformanceRepository extends BaseRepository {
  constructor() {
    super('non-conformances');
  }
}

module.exports = new NonConformanceRepository();
