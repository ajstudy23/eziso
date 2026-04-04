const dashboardRepository = require('../../models/DashboardRepository');
const logger = require('../../config/logger');

class DashboardService {
  async getStats(companyId) {
    try {
      const stats = await dashboardRepository.getStats(companyId);
      return stats;
    } catch (error) {
      logger.error({ error, companyId }, 'Error fetching dashboard stats');
      throw error;
    }
  }

  async getRecentOrders(companyId, limit = 10) {
    try {
      const orders = await dashboardRepository.getRecentOrders(companyId, limit);
      return orders;
    } catch (error) {
      logger.error({ error, companyId }, 'Error fetching recent orders');
      throw error;
    }
  }

  async getAlerts(companyId) {
    try {
      return await dashboardRepository.getAlerts(companyId);
    } catch (error) {
      logger.error({ error, companyId }, 'Error fetching dashboard alerts');
      throw error;
    }
  }

  async getNotifications(companyId, limit = 10) {
    try {
      const notifications = await dashboardRepository.getNotifications(companyId, limit);
      return notifications;
    } catch (error) {
      logger.error({ error, companyId }, 'Error fetching notifications');
      throw error;
    }
  }
}

module.exports = new DashboardService();
