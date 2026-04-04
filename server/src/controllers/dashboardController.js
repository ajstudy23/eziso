const dashboardService = require('../services/dashboard/dashboardService');
const ApiResponse = require('../utils/response');

class DashboardController {
  async getStats(req, res, next) {
    try {
      const { companyId } = req.user;
      const stats = await dashboardService.getStats(companyId);
      return ApiResponse.success(res, stats);
    } catch (error) {
      next(error);
    }
  }

  async getRecentOrders(req, res, next) {
    try {
      const { companyId } = req.user;
      const limit = parseInt(req.query.limit) || 10;
      const orders = await dashboardService.getRecentOrders(companyId, limit);
      return ApiResponse.success(res, orders);
    } catch (error) {
      next(error);
    }
  }

  async getAlerts(req, res, next) {
    try {
      const { companyId } = req.user;
      const alerts = await dashboardService.getAlerts(companyId);
      return ApiResponse.success(res, alerts);
    } catch (error) {
      next(error);
    }
  }

  async getNotifications(req, res, next) {
    try {
      const { companyId } = req.user;
      const limit = parseInt(req.query.limit) || 10;
      const notifications = await dashboardService.getNotifications(companyId, limit);
      return ApiResponse.success(res, notifications);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DashboardController();
