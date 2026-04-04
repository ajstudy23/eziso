const companyService = require('../services/company/companyService');
const ApiResponse = require('../utils/response');
const { sanitizeObject } = require('../utils/sanitize');

/**
 * Company Controller
 * Handles HTTP requests for company info endpoints
 */
class CompanyController {
  /**
   * Get company info
   * GET /api/v1/company
   */
  async getCompanyInfo(req, res, next) {
    try {
      const { companyId } = req.user;

      const company = await companyService.getCompanyInfo(companyId);

      if (!company) {
        // Return empty object for new companies instead of error
        return ApiResponse.success(res, {
          companyName: '',
          industry: '',
          location: '',
          employees: null,
          yearEstablished: null,
          productsServices: '',
          keyCustomers: '',
          facilitiesDescription: '',
          certifications: '',
        });
      }

      return ApiResponse.success(res, company);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update company info
   * PUT /api/v1/company
   */
  async updateCompanyInfo(req, res, next) {
    try {
      const { companyId } = req.user;

      // Sanitize input to prevent XSS
      const sanitizedData = sanitizeObject(req.body);

      const updatedCompany = await companyService.updateCompanyInfo(companyId, sanitizedData);

      return ApiResponse.success(res, updatedCompany);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CompanyController();
