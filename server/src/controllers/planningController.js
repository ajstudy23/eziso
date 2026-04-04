const planningService = require('../services/planning/planningService');
const ApiResponse = require('../utils/response');

class PlanningController {
  // QMS Scope
  async getQMSScope(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await planningService.getQMSScope(companyId);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async updateQMSScope(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await planningService.updateQMSScope(companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  // Quality Policy
  async getQualityPolicy(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await planningService.getQualityPolicy(companyId);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async updateQualityPolicy(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await planningService.updateQualityPolicy(companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  // SWOT
  async getAllSWOT(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await planningService.getAllSWOT(companyId);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async createSWOT(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await planningService.createSWOT(companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  // PESTLE
  async getAllPESTLE(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await planningService.getAllPESTLE(companyId);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async createPESTLE(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await planningService.createPESTLE(companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  // Planning Information
  async getPlanningInfo(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await planningService.getPlanningInfo(companyId);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async updatePlanningInfo(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await planningService.updatePlanningInfo(companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PlanningController();
