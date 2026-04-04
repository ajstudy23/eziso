const BaseRepository = require('./BaseRepository');

/**
 * Risk Repository
 * Handles risk management data
 */
class RiskRepository extends BaseRepository {
  constructor() {
    super('risks');
  }

  /**
   * Get all risks for a company
   */
  async findByCompanyId(companyId, options = {}) {
    return this.queryByCompanyId(companyId, options);
  }

  /**
   * Create risk
   */
  async createRisk(riskData) {
    return this.create(riskData);
  }

  /**
   * Update risk
   */
  async updateRisk(riskId, updates) {
    return this.update(riskId, updates);
  }

  /**
   * Delete risk
   */
  async deleteRisk(riskId) {
    return this.delete(riskId);
  }
}

module.exports = new RiskRepository();
