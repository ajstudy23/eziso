const changeRequestRepository = require('../../models/ChangeRequestRepository');
const logger = require('../../config/logger');

class ChangeService {
  async getAllChangeRequests(companyId, options = {}) {
    return changeRequestRepository.queryByCompanyId(companyId, options);
  }

  async createChangeRequest(companyId, data) {
    return changeRequestRepository.create(companyId, data);
  }

  async updateChangeRequest(id, companyId, data) {
    return changeRequestRepository.update(id, companyId, data);
  }

  async deleteChangeRequest(id, companyId) {
    return changeRequestRepository.delete(id, companyId);
  }
}

module.exports = new ChangeService();
