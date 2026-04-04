const BaseRepository = require('./BaseRepository');

class QMSScopeRepository extends BaseRepository {
  constructor() {
    super('qms-scope');
  }
}

module.exports = new QMSScopeRepository();
