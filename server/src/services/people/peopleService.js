const staffRepository = require('../../models/StaffRepository');
const organizationRepository = require('../../models/OrganizationRepository');
const userRepository = require('../../models/UserRepository');
const logger = require('../../config/logger');

class PeopleService {
  // Staff Register
  async getAllStaff(companyId, options = {}) {
    return staffRepository.queryByCompanyId(companyId, options);
  }

  async createStaff(companyId, data) {
    return staffRepository.create(companyId, data);
  }

  async updateStaff(id, companyId, data) {
    return staffRepository.update(id, companyId, data);
  }

  async deleteStaff(id, companyId) {
    return staffRepository.delete(id, companyId);
  }

  // Organization Structure
  async getAllOrganization(companyId, options = {}) {
    return organizationRepository.queryByCompanyId(companyId, options);
  }

  async createOrganization(companyId, data) {
    return organizationRepository.create(companyId, data);
  }

  async updateOrganization(id, companyId, data) {
    return organizationRepository.update(id, companyId, data);
  }

  async deleteOrganization(id, companyId) {
    return organizationRepository.delete(id, companyId);
  }

  // Users
  async getAllUsers(companyId, options = {}) {
    return userRepository.queryByCompanyId(companyId, options);
  }
}

module.exports = new PeopleService();
