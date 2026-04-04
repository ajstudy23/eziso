const riskRepository = require('../../models/RiskRepository');
const objectiveRepository = require('../../models/ObjectiveRepository');
const opportunityRepository = require('../../models/OpportunityRepository');
const objectiveReadingRepository = require('../../models/ObjectiveReadingRepository');
const logger = require('../../config/logger');

class RiskService {
  // Risks
  async getAllRisks(companyId, options = {}) {
    return riskRepository.queryByCompanyId(companyId, options);
  }

  async createRisk(companyId, data) {
    const l = parseFloat(data.likelihood);
    const i = parseFloat(data.impact);
    const submitData = { ...data };
    if (!isNaN(l) && !isNaN(i)) submitData.risk_score = l * i;
    return riskRepository.create(companyId, submitData);
  }

  async getRiskById(id, companyId) {
    return riskRepository.getById(id, companyId);
  }

  async updateRisk(id, companyId, data) {
    if (data.likelihood !== undefined || data.impact !== undefined) {
      const existing = await riskRepository.getById(id, companyId);
      const l = parseFloat(data.likelihood ?? existing.likelihood);
      const i = parseFloat(data.impact ?? existing.impact);
      if (!isNaN(l) && !isNaN(i)) data.risk_score = l * i;
    }
    return riskRepository.update(id, companyId, data);
  }

  async deleteRisk(id, companyId) {
    return riskRepository.delete(id, companyId);
  }

  // Objectives
  async getAllObjectives(companyId, options = {}) {
    return objectiveRepository.queryByCompanyId(companyId, options);
  }

  async createObjective(companyId, data) {
    return objectiveRepository.create(companyId, data);
  }

  async updateObjective(id, companyId, data) {
    return objectiveRepository.update(id, companyId, data);
  }

  async deleteObjective(id, companyId) {
    return objectiveRepository.delete(id, companyId);
  }

  // Opportunities
  async getAllOpportunities(companyId, options = {}) {
    return opportunityRepository.queryByCompanyId(companyId, options);
  }

  async createOpportunity(companyId, data) {
    return opportunityRepository.create(companyId, data);
  }

  async updateOpportunity(id, companyId, data) {
    return opportunityRepository.update(id, companyId, data);
  }

  async deleteOpportunity(id, companyId) {
    return opportunityRepository.delete(id, companyId);
  }

  // Objective Readings (performance tracking)
  async getObjectiveReadings(objectiveId, companyId) {
    return objectiveReadingRepository.getByObjective(objectiveId, companyId);
  }

  async createObjectiveReading(companyId, data) {
    return objectiveReadingRepository.create(companyId, data);
  }

  async deleteObjectiveReading(id, companyId) {
    return objectiveReadingRepository.delete(id, companyId);
  }
}

module.exports = new RiskService();
