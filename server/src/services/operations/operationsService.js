const orderRepository = require('../../models/OrderRepository');
const productRepository = require('../../models/ProductRepository');
const workflowRepository = require('../../models/WorkflowRepository');
const workflowStepRepository = require('../../models/WorkflowStepRepository');
const nonConformanceRepository = require('../../models/NonConformanceRepository');
const actionRepository = require('../../models/ActionRepository');
const purchaseOrderRepository = require('../../models/PurchaseOrderRepository');
const inspectionRecordRepository = require('../../models/InspectionRecordRepository');
const logger = require('../../config/logger');
const { NotFoundError } = require('../../utils/errors');

class OperationsService {
  // Orders
  async getAllOrders(companyId, options = {}) {
    return orderRepository.queryByCompanyId(companyId, options);
  }

  async createOrder(companyId, data) {
    return orderRepository.create(companyId, data);
  }

  async getOrderById(id, companyId) {
    return orderRepository.getById(id, companyId);
  }

  async updateOrder(id, companyId, data) {
    const existing = await orderRepository.getById(id, companyId);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Order', id);
    }
    return orderRepository.update(id, companyId, data);
  }

  async deleteOrder(id, companyId) {
    const existing = await orderRepository.getById(id, companyId);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Order', id);
    }
    return orderRepository.delete(id, companyId);
  }

  async updateOrderStep(orderId, stepRecordId, companyId, updates) {
    return orderRepository.updateStepRecord(orderId, stepRecordId, updates);
  }

  // Products
  async getAllProducts(companyId, options = {}) {
    return productRepository.queryByCompanyId(companyId, options);
  }

  async createProduct(companyId, data) {
    const productData = {
      ...data,
      company_id: companyId,
    };
    return productRepository.create(productData);
  }

  async updateProduct(id, companyId, data) {
    const existing = await productRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Product', id);
    }
    return productRepository.update(id, data);
  }

  async deleteProduct(id, companyId) {
    const existing = await productRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Product', id);
    }
    await productRepository.delete(id);
    logger.info({ companyId, productId: id }, 'Product deleted');
    return { message: 'Product deleted successfully' };
  }

  // Workflows
  async getAllWorkflows(companyId, options = {}) {
    return workflowRepository.queryByCompanyId(companyId, options);
  }

  async createWorkflow(companyId, data) {
    const workflowData = {
      ...data,
      company_id: companyId,
    };
    return workflowRepository.create(workflowData);
  }

  async updateWorkflow(id, companyId, data) {
    const existing = await workflowRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Workflow', id);
    }
    return workflowRepository.update(id, data);
  }

  async getWorkflowSteps(workflowId, companyId) {
    return workflowRepository.getSteps(workflowId, companyId);
  }

  async createWorkflowStep(workflowId, companyId, data) {
    const workflow = await workflowRepository.getById(workflowId);
    if (!workflow || workflow.company_id !== companyId) {
      throw new NotFoundError('Workflow', workflowId);
    }
    const stepData = {
      ...data,
      workflow_id: workflowId,
      company_id: companyId,
    };
    return workflowStepRepository.create(stepData);
  }

  async updateWorkflowStep(workflowId, stepId, companyId, data) {
    const workflow = await workflowRepository.getById(workflowId);
    if (!workflow || workflow.company_id !== companyId) {
      throw new NotFoundError('Workflow', workflowId);
    }
    const step = await workflowStepRepository.getById(stepId);
    if (!step || step.workflow_id !== workflowId) {
      throw new NotFoundError('WorkflowStep', stepId);
    }
    return workflowStepRepository.update(stepId, data);
  }

  async deleteWorkflowStep(workflowId, stepId, companyId) {
    const workflow = await workflowRepository.getById(workflowId);
    if (!workflow || workflow.company_id !== companyId) {
      throw new NotFoundError('Workflow', workflowId);
    }
    const step = await workflowStepRepository.getById(stepId);
    if (!step || step.workflow_id !== workflowId) {
      throw new NotFoundError('WorkflowStep', stepId);
    }
    await workflowStepRepository.delete(stepId);
    logger.info({ companyId, workflowId, stepId }, 'Workflow step deleted');
    return { message: 'Workflow step deleted successfully' };
  }

  // Non-Conformances
  async getAllNonConformances(companyId, options = {}) {
    return nonConformanceRepository.queryByCompanyId(companyId, options);
  }

  async createNonConformance(companyId, data) {
    return nonConformanceRepository.create(companyId, data);
  }

  async updateNonConformance(id, companyId, data) {
    const existing = await nonConformanceRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Non-Conformance', id);
    }
    return nonConformanceRepository.update(id, data);
  }

  async deleteNonConformance(id, companyId) {
    const existing = await nonConformanceRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Non-Conformance', id);
    }
    return nonConformanceRepository.delete(id);
  }

  // Actions
  async getAllActions(companyId, options = {}) {
    return actionRepository.queryByCompanyId(companyId, options);
  }

  async createAction(companyId, data) {
    return actionRepository.create(companyId, data);
  }

  async updateAction(id, companyId, data) {
    return actionRepository.update(id, companyId, data);
  }

  async deleteAction(id, companyId) {
    return actionRepository.delete(id, companyId);
  }

  // Purchase Orders
  async getAllPurchaseOrders(companyId, options = {}) {
    return purchaseOrderRepository.queryByCompanyId(companyId, options);
  }

  async getPurchaseOrderById(id, companyId) {
    const po = await purchaseOrderRepository.getById(id);
    if (!po || po.company_id !== companyId) {
      throw new NotFoundError('Purchase Order', id);
    }
    return po;
  }

  async createPurchaseOrder(companyId, data) {
    const poData = {
      ...data,
      company_id: companyId,
    };
    return purchaseOrderRepository.create(poData);
  }

  async updatePurchaseOrder(id, companyId, data) {
    const existing = await purchaseOrderRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Purchase Order', id);
    }
    return purchaseOrderRepository.update(id, data);
  }

  async deletePurchaseOrder(id, companyId) {
    const existing = await purchaseOrderRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Purchase Order', id);
    }
    await purchaseOrderRepository.delete(id);
    logger.info({ companyId, purchaseOrderId: id }, 'Purchase order deleted');
    return { message: 'Purchase order deleted successfully' };
  }

  // Inspection Records
  async getAllInspectionRecords(companyId, options = {}) {
    return inspectionRecordRepository.queryByCompanyId(companyId, options);
  }

  async getOrderInspectionRecords(orderId, companyId) {
    return inspectionRecordRepository.getByOrder(orderId, companyId);
  }

  async createInspectionRecord(companyId, data) {
    return inspectionRecordRepository.create(companyId, data);
  }

  async updateInspectionRecord(id, companyId, data) {
    const existing = await inspectionRecordRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Inspection Record', id);
    }
    return inspectionRecordRepository.update(id, data);
  }

  async deleteInspectionRecord(id, companyId) {
    const existing = await inspectionRecordRepository.getById(id);
    if (!existing || existing.company_id !== companyId) {
      throw new NotFoundError('Inspection Record', id);
    }
    await inspectionRecordRepository.delete(id);
    return { message: 'Inspection record deleted successfully' };
  }
}

module.exports = new OperationsService();
