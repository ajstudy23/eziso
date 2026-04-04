const BaseRepository = require('./BaseRepository');

class AuditRepository extends BaseRepository {
  constructor() {
    super('audits');
  }
}

module.exports = new AuditRepository();
