const contextService = require('../services/context/contextService');
const ApiResponse = require('../utils/response');

class ContextController {
  // Interested Parties
  async getAllInterestedParties(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await contextService.getAllInterestedParties(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, {
        limit: result.limit || 50,
        nextToken: result.nextToken,
      });
    } catch (error) {
      next(error);
    }
  }

  async createInterestedParty(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await contextService.createInterestedParty(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateInterestedParty(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await contextService.updateInterestedParty(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteInterestedParty(req, res, next) {
    try {
      const { companyId } = req.user;
      await contextService.deleteInterestedParty(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Interested party deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // Context Information
  async getContextInfo(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await contextService.getContextInfo(companyId);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async updateContextInfo(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await contextService.updateContextInfo(companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  // Leadership Information
  async getLeadershipInfo(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await contextService.getLeadershipInfo(companyId);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async updateLeadershipInfo(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await contextService.updateLeadershipInfo(companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ContextController();
