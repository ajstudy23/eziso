const interestedPartyRepository = require('../../models/InterestedPartyRepository');
const contextRepository = require('../../models/ContextRepository');
const leadershipRepository = require('../../models/LeadershipRepository');
const logger = require('../../config/logger');

class ContextService {
  // Interested Parties
  async getAllInterestedParties(companyId, options = {}) {
    return interestedPartyRepository.queryByCompanyId(companyId, options);
  }

  async createInterestedParty(companyId, data) {
    return interestedPartyRepository.create(companyId, data);
  }

  async updateInterestedParty(id, companyId, data) {
    // Verify the item belongs to the company
    const existing = await interestedPartyRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      const { NotFoundError } = require('../../utils/errors');
      throw new NotFoundError('Interested party', id);
    }
    return interestedPartyRepository.update(id, data);
  }

  async deleteInterestedParty(id, companyId) {
    return interestedPartyRepository.delete(id, companyId);
  }

  // Context Information
  async getContextInfo(companyId) {
    return contextRepository.getByCompanyId(companyId);
  }

  async updateContextInfo(companyId, data) {
    return contextRepository.upsertByCompanyId(companyId, data);
  }

  // Leadership Information
  async getLeadershipInfo(companyId) {
    return leadershipRepository.getByCompanyId(companyId);
  }

  async updateLeadershipInfo(companyId, data) {
    return leadershipRepository.upsertByCompanyId(companyId, data);
  }
}

module.exports = new ContextService();
