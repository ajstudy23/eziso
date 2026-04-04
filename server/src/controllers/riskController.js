const riskService = require('../services/risk/riskService');
const ApiResponse = require('../utils/response');

class RiskController {
  // Risks
  async getAllRisks(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await riskService.getAllRisks(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createRisk(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await riskService.createRisk(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async getRiskById(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await riskService.getRiskById(req.params.id, companyId);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async updateRisk(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await riskService.updateRisk(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteRisk(req, res, next) {
    try {
      const { companyId } = req.user;
      await riskService.deleteRisk(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Risk deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // Objectives
  async getAllObjectives(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await riskService.getAllObjectives(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createObjective(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await riskService.createObjective(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateObjective(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await riskService.updateObjective(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteObjective(req, res, next) {
    try {
      const { companyId } = req.user;
      await riskService.deleteObjective(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Objective deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // Opportunities
  async getAllOpportunities(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await riskService.getAllOpportunities(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createOpportunity(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await riskService.createOpportunity(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateOpportunity(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await riskService.updateOpportunity(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteOpportunity(req, res, next) {
    try {
      const { companyId } = req.user;
      await riskService.deleteOpportunity(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Opportunity deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // Objective Readings
  async getObjectiveReadings(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await riskService.getObjectiveReadings(req.params.id, companyId);
      return ApiResponse.success(res, result.items || []);
    } catch (error) { next(error); }
  }

  async createObjectiveReading(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await riskService.createObjectiveReading(companyId, { ...req.body, objective_id: req.params.id });
      return ApiResponse.success(res, data, 201);
    } catch (error) { next(error); }
  }

  async deleteObjectiveReading(req, res, next) {
    try {
      const { companyId } = req.user;
      await riskService.deleteObjectiveReading(req.params.readingId, companyId);
      return ApiResponse.success(res, { message: 'Reading deleted' });
    } catch (error) { next(error); }
  }
}

module.exports = new RiskController();
