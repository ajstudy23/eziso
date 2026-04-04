const BaseRepository = require('./BaseRepository');

class PESTLERepository extends BaseRepository {
  constructor() {
    super('pestle-analysis');
  }

  async getAllByCompany(companyId, options = {}) {
    return this.queryByCompanyId(companyId, options);
  }
}

module.exports = new PESTLERepository();
