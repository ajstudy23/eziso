const changeService = require('../services/change/changeService');
const ApiResponse = require('../utils/response');

class ChangeController {
  async getAllChangeRequests(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await changeService.getAllChangeRequests(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createChangeRequest(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await changeService.createChangeRequest(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateChangeRequest(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await changeService.updateChangeRequest(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteChangeRequest(req, res, next) {
    try {
      const { companyId } = req.user;
      await changeService.deleteChangeRequest(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Change request deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ChangeController();
