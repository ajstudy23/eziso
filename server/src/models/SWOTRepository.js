const BaseRepository = require('./BaseRepository');

class SWOTRepository extends BaseRepository {
  constructor() {
    super('swot-analysis');
  }

  async getAllByCompany(companyId, options = {}) {
    return this.queryByCompanyId(companyId, options);
  }
}

module.exports = new SWOTRepository();
