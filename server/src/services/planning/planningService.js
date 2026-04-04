const qmsScopeRepository = require('../../models/QMSScopeRepository');
const qualityPolicyRepository = require('../../models/QualityPolicyRepository');
const swotRepository = require('../../models/SWOTRepository');
const pestleRepository = require('../../models/PESTLERepository');
const planningRepository = require('../../models/PlanningRepository');
const logger = require('../../config/logger');

class PlanningService {
  // QMS Scope
  async getQMSScope(companyId) {
    return qmsScopeRepository.getByCompanyId(companyId);
  }

  async updateQMSScope(companyId, data) {
    return qmsScopeRepository.upsertByCompanyId(companyId, data);
  }

  // Quality Policy
  async getQualityPolicy(companyId) {
    return qualityPolicyRepository.getByCompanyId(companyId);
  }

  async updateQualityPolicy(companyId, data) {
    return qualityPolicyRepository.upsertByCompanyId(companyId, data);
  }

  // SWOT Analysis — stored as a single document per company
  async getAllSWOT(companyId) {
    return swotRepository.getByCompanyId(companyId);
  }

  async createSWOT(companyId, data) {
    return swotRepository.upsertByCompanyId(companyId, data);
  }

  // PESTLE Analysis — stored as a single document per company
  async getAllPESTLE(companyId) {
    return pestleRepository.getByCompanyId(companyId);
  }

  async createPESTLE(companyId, data) {
    return pestleRepository.upsertByCompanyId(companyId, data);
  }

  // Planning Information
  async getPlanningInfo(companyId) {
    return planningRepository.getByCompanyId(companyId);
  }

  async updatePlanningInfo(companyId, data) {
    return planningRepository.upsertByCompanyId(companyId, data);
  }
}

module.exports = new PlanningService();
