const { QueryCommand } = require('@aws-sdk/lib-dynamodb');
const { ddbDocClient, getTableName } = require('../config/dynamodb');
const logger = require('../config/logger');

class DashboardRepository {
  async getStats(companyId) {
    try {
      const [orders, equipment, actions] = await Promise.all([
        this.getAllByCompany('orders', companyId),
        this.getAllByCompany('equipment', companyId),
        this.getAllByCompany('actions', companyId),
      ]);

      const today = new Date().toISOString().split('T')[0];

      const activeOrders = orders.filter(
        (o) => o.status && !['completed', 'cancelled'].includes(o.status)
      ).length;

      const overdueCalibrations = equipment.filter((e) => {
        if (!e.next_calibration_date) return false;
        return e.next_calibration_date < today;
      }).length;

      const openActions = actions.filter(
        (a) => a.status && ['open', 'in-progress'].includes(a.status)
      ).length;

      return {
        activeOrders,
        overdueCalibrations,
        trainingDue: 0,
        openActions,
      };
    } catch (error) {
      logger.error({ error, companyId }, 'Error fetching dashboard stats');
      throw error;
    }
  }

  async getAllByCompany(tableName, companyId) {
    const items = [];
    let lastKey;

    do {
      const params = {
        TableName: getTableName(tableName),
        IndexName: 'CompanyIndex',
        KeyConditionExpression: 'company_id = :company_id',
        ExpressionAttributeValues: { ':company_id': companyId },
      };
      if (lastKey) params.ExclusiveStartKey = lastKey;

      const result = await ddbDocClient.send(new QueryCommand(params));
      items.push(...(result.Items || []));
      lastKey = result.LastEvaluatedKey;
    } while (lastKey);

    return items;
  }

  async getRecentOrders(companyId, limit = 10) {
    try {
      const result = await ddbDocClient.send(
        new QueryCommand({
          TableName: getTableName('orders'),
          IndexName: 'CompanyIndex',
          KeyConditionExpression: 'company_id = :company_id',
          ExpressionAttributeValues: {
            ':company_id': companyId,
          },
          Limit: limit,
          ScanIndexForward: false,
        })
      );

      return result.Items || [];
    } catch (error) {
      logger.error({ error, companyId }, 'Error fetching recent orders');
      throw error;
    }
  }

  async getAlerts(companyId) {
    const today = new Date().toISOString().split('T')[0];
    const soon = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const [equipment, actions, scars, trainingRecords] = await Promise.all([
      this.getAllByCompany('equipment', companyId),
      this.getAllByCompany('actions', companyId),
      this.getAllByCompany('scars', companyId).catch(() => []),
      this.getAllByCompany('training-records', companyId).catch(() => []),
    ]);

    const alerts = [];

    // Overdue calibrations
    equipment.forEach((e) => {
      if (!e.next_calibration_date) return;
      if (e.next_calibration_date < today) {
        alerts.push({ type: 'calibration_overdue', severity: 'high', message: `${e.name || e.equipment_id} calibration overdue`, link: '/section-7/calibration', id: e.id });
      } else if (e.next_calibration_date <= soon) {
        alerts.push({ type: 'calibration_due', severity: 'medium', message: `${e.name || e.equipment_id} calibration due ${e.next_calibration_date}`, link: '/section-7/calibration', id: e.id });
      }
    });

    // Overdue actions
    actions.forEach((a) => {
      if (!a.due_date || ['completed', 'closed', 'cancelled'].includes(a.status)) return;
      if (a.due_date < today) {
        alerts.push({ type: 'action_overdue', severity: 'high', message: `Action overdue: ${a.title || a.id}`, link: '/section-10/actions', id: a.id });
      }
    });

    // Open SCARs past due
    scars.forEach((s) => {
      if (!s.due_date || ['closed', 'rejected'].includes(s.status)) return;
      if (s.due_date < today) {
        alerts.push({ type: 'scar_overdue', severity: 'high', message: `SCAR ${s.scar_number} response overdue from ${s.supplier_name}`, link: '/section-8/scars', id: s.id });
      }
    });

    // Expired training
    trainingRecords.forEach((t) => {
      if (!t.expiry_date) return;
      if (t.expiry_date < today) {
        alerts.push({ type: 'training_expired', severity: 'high', message: `Training expired: ${t.training_name}`, link: '/section-7/training', id: t.id });
      } else if (t.expiry_date <= soon) {
        alerts.push({ type: 'training_due', severity: 'medium', message: `Training expiring: ${t.training_name} on ${t.expiry_date}`, link: '/section-7/training', id: t.id });
      }
    });

    // Sort: high first
    alerts.sort((a, b) => (a.severity === 'high' ? -1 : 1));

    return alerts;
  }

  async getNotifications(companyId, limit = 10) {
    try {
      const result = await ddbDocClient.send(
        new QueryCommand({
          TableName: getTableName('notifications'),
          IndexName: 'CompanyIndex',
          KeyConditionExpression: 'company_id = :company_id',
          ExpressionAttributeValues: {
            ':company_id': companyId,
          },
          Limit: limit,
          ScanIndexForward: false,
        })
      );

      return result.Items || [];
    } catch (error) {
      logger.error({ error, companyId }, 'Error fetching notifications');
      throw error;
    }
  }
}

module.exports = new DashboardRepository();
