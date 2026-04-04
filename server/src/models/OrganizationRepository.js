const BaseRepository = require('./BaseRepository');

class OrganizationRepository extends BaseRepository {
  constructor() {
    super('organization-structure');
  }
}

module.exports = new OrganizationRepository();
