const operationsService = require('../services/operations/operationsService');
const ApiResponse = require('../utils/response');

class OperationsController {
  // Orders
  async getAllOrders(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await operationsService.getAllOrders(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createOrder(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.createOrder(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async getOrderById(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.getOrderById(req.params.id, companyId);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async updateOrder(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.updateOrder(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteOrder(req, res, next) {
    try {
      const { companyId } = req.user;
      await operationsService.deleteOrder(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Order deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  async updateOrderStep(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.updateOrderStep(
        req.params.id,
        req.params.stepRecordId,
        companyId,
        req.body
      );
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  // Products
  async getAllProducts(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await operationsService.getAllProducts(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createProduct(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.createProduct(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateProduct(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.updateProduct(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteProduct(req, res, next) {
    try {
      const { companyId } = req.user;
      await operationsService.deleteProduct(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Product deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // Workflows
  async getAllWorkflows(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await operationsService.getAllWorkflows(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createWorkflow(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.createWorkflow(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateWorkflow(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.updateWorkflow(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async getWorkflowSteps(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.getWorkflowSteps(req.params.id, companyId);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async createWorkflowStep(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.createWorkflowStep(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateWorkflowStep(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.updateWorkflowStep(req.params.workflowId, req.params.stepId, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteWorkflowStep(req, res, next) {
    try {
      const { companyId } = req.user;
      await operationsService.deleteWorkflowStep(req.params.workflowId, req.params.stepId, companyId);
      return ApiResponse.success(res, { message: 'Workflow step deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // Non-Conformances
  async getAllNonConformances(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await operationsService.getAllNonConformances(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createNonConformance(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.createNonConformance(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateNonConformance(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.updateNonConformance(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteNonConformance(req, res, next) {
    try {
      const { companyId } = req.user;
      await operationsService.deleteNonConformance(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Non-conformance deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // Actions
  async getAllActions(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await operationsService.getAllActions(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async createAction(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.createAction(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateAction(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.updateAction(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteAction(req, res, next) {
    try {
      const { companyId } = req.user;
      await operationsService.deleteAction(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Action deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // Purchase Orders
  async getAllPurchaseOrders(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await operationsService.getAllPurchaseOrders(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async getPurchaseOrderById(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.getPurchaseOrderById(req.params.id, companyId);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async createPurchaseOrder(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.createPurchaseOrder(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updatePurchaseOrder(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.updatePurchaseOrder(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deletePurchaseOrder(req, res, next) {
    try {
      const { companyId } = req.user;
      await operationsService.deletePurchaseOrder(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Purchase order deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // Inspection Records
  async getAllInspectionRecords(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await operationsService.getAllInspectionRecords(companyId, {
        limit: parseInt(req.query.limit) || 50,
        nextToken: req.query.nextToken,
      });
      return ApiResponse.paginated(res, result.items, { limit: result.limit || 50, nextToken: result.nextToken });
    } catch (error) {
      next(error);
    }
  }

  async getOrderInspectionRecords(req, res, next) {
    try {
      const { companyId } = req.user;
      const result = await operationsService.getOrderInspectionRecords(req.params.orderId, companyId);
      return ApiResponse.success(res, result.items || []);
    } catch (error) {
      next(error);
    }
  }

  async createInspectionRecord(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.createInspectionRecord(companyId, req.body);
      return ApiResponse.success(res, data, 201);
    } catch (error) {
      next(error);
    }
  }

  async updateInspectionRecord(req, res, next) {
    try {
      const { companyId } = req.user;
      const data = await operationsService.updateInspectionRecord(req.params.id, companyId, req.body);
      return ApiResponse.success(res, data);
    } catch (error) {
      next(error);
    }
  }

  async deleteInspectionRecord(req, res, next) {
    try {
      const { companyId } = req.user;
      await operationsService.deleteInspectionRecord(req.params.id, companyId);
      return ApiResponse.success(res, { message: 'Inspection record deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new OperationsController();
