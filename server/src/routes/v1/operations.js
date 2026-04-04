const express = require('express');
const router = express.Router();
const operationsController = require('../../controllers/operationsController');
const { authenticate } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const {
  orderSchema,
  orderStepUpdateSchema,
  nonConformanceSchema,
  nonConformanceUpdateSchema,
  actionSchema,
  actionUpdateSchema,
  productSchema,
  workflowSchema,
  workflowStepSchema,
  purchaseOrderSchema,
  purchaseOrderUpdateSchema,
  inspectionRecordSchema,
} = require('../../validators/operationsValidator');

router.use(authenticate);

// Orders
router.get('/orders', operationsController.getAllOrders.bind(operationsController));
router.post('/orders', validate(orderSchema), operationsController.createOrder.bind(operationsController));
router.get('/orders/:id', operationsController.getOrderById.bind(operationsController));
router.put('/orders/:id', validate(orderSchema), operationsController.updateOrder.bind(operationsController));
router.delete('/orders/:id', operationsController.deleteOrder.bind(operationsController));
router.put('/orders/:id/steps/:stepRecordId', validate(orderStepUpdateSchema), operationsController.updateOrderStep.bind(operationsController));

// Products
router.get('/products', operationsController.getAllProducts.bind(operationsController));
router.post('/products', validate(productSchema), operationsController.createProduct.bind(operationsController));
router.put('/products/:id', validate(productSchema), operationsController.updateProduct.bind(operationsController));
router.delete('/products/:id', operationsController.deleteProduct.bind(operationsController));

// Workflows
router.get('/workflows', operationsController.getAllWorkflows.bind(operationsController));
router.post('/workflows', validate(workflowSchema), operationsController.createWorkflow.bind(operationsController));
router.put('/workflows/:id', validate(workflowSchema), operationsController.updateWorkflow.bind(operationsController));
router.get('/workflows/:id/steps', operationsController.getWorkflowSteps.bind(operationsController));
router.post('/workflows/:id/steps', validate(workflowStepSchema), operationsController.createWorkflowStep.bind(operationsController));
router.put('/workflows/:workflowId/steps/:stepId', validate(workflowStepSchema), operationsController.updateWorkflowStep.bind(operationsController));
router.delete('/workflows/:workflowId/steps/:stepId', operationsController.deleteWorkflowStep.bind(operationsController));

// Non-Conformances
router.get('/non-conformances', operationsController.getAllNonConformances.bind(operationsController));
router.post('/non-conformances', validate(nonConformanceSchema), operationsController.createNonConformance.bind(operationsController));
router.put('/non-conformances/:id', validate(nonConformanceUpdateSchema), operationsController.updateNonConformance.bind(operationsController));
router.delete('/non-conformances/:id', operationsController.deleteNonConformance.bind(operationsController));

// Actions
router.get('/actions', operationsController.getAllActions.bind(operationsController));
router.post('/actions', validate(actionSchema), operationsController.createAction.bind(operationsController));
router.put('/actions/:id', validate(actionUpdateSchema), operationsController.updateAction.bind(operationsController));
router.delete('/actions/:id', operationsController.deleteAction.bind(operationsController));

// Purchase Orders
router.get('/purchase-orders', operationsController.getAllPurchaseOrders.bind(operationsController));
router.post('/purchase-orders', validate(purchaseOrderSchema), operationsController.createPurchaseOrder.bind(operationsController));
router.get('/purchase-orders/:id', operationsController.getPurchaseOrderById.bind(operationsController));
router.put('/purchase-orders/:id', validate(purchaseOrderUpdateSchema), operationsController.updatePurchaseOrder.bind(operationsController));
router.delete('/purchase-orders/:id', operationsController.deletePurchaseOrder.bind(operationsController));

// Inspection Records
router.get('/inspection-records', operationsController.getAllInspectionRecords.bind(operationsController));
router.get('/orders/:orderId/inspection-records', operationsController.getOrderInspectionRecords.bind(operationsController));
router.post('/inspection-records', validate(inspectionRecordSchema), operationsController.createInspectionRecord.bind(operationsController));
router.put('/inspection-records/:id', validate(inspectionRecordSchema), operationsController.updateInspectionRecord.bind(operationsController));
router.delete('/inspection-records/:id', operationsController.deleteInspectionRecord.bind(operationsController));

module.exports = router;
