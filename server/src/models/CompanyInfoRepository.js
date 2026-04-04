const BaseRepository = require('./BaseRepository');

/**
 * Company Info Repository
 * Handles company information (one record per company)
 */
class CompanyInfoRepository extends BaseRepository {
  constructor() {
    super('company-info');
  }

  /**
   * Get company info by company ID
   */
  async findByCompanyId(companyId) {
    return this.getByCompanyId(companyId);
  }

  /**
   * Create or update company info
   */
  async upsert(companyId, data) {
    return this.upsertByCompanyId(companyId, data);
  }
}

module.exports = new CompanyInfoRepository();
