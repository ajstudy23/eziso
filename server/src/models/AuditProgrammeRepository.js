const BaseRepository = require('./BaseRepository');

class AuditProgrammeRepository extends BaseRepository {
  constructor() {
    super('audit-programme');
  }
}

module.exports = new AuditProgrammeRepository();
