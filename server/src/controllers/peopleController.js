const peopleService = require('../services/people/peopleService');
const ApiResponse = require('../utils/response');

class PeopleController {
  // Staff Register
  async getAllStaff(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await peopleService.getAllStaff(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createStaff(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await peopleService.createStaff(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateStaff(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await peopleService.updateStaff(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteStaff(req, res, next) {
    try {
      const { companyId } = req.user;
      await peopleService.deleteStaff(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Staff member deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // Organization Structure
  async getAllOrganization(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await peopleService.getAllOrganization(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async getOrganizationStructure(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await peopleService.getAllOrganization(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createOrganization(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await peopleService.createOrganization(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateOrganizationStructure(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await peopleService.createOrganization(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateOrganization(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await peopleService.updateOrganization(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteOrganization(req, res, next) {
    try {
      const { companyId } = req.user;
      await peopleService.deleteOrganization(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Organization record deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // Users
  async getAllUsers(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await peopleService.getAllUsers(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PeopleController();
