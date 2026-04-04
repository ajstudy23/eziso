const companyRepository = require('../../models/CompanyInfoRepository');
const logger = require('../../config/logger');

class CompanyService {
  async getCompanyInfo(companyId) {
    return companyRepository.getByCompanyId(companyId);
  }

  async updateCompanyInfo(companyId, data) {
    const result = await companyRepository.upsertByCompanyId(companyId, data);

    logger.info(
      {
        companyId,
        fields: Object.keys(data),
      },
      'Company info updated'
    );

    return result;
  }
}

module.exports = new CompanyService();
