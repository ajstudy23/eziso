const Joi = require('joi');

const orderSchema = Joi.object({
  order_number: Joi.string().required().min(1).max(100),
  customer_name: Joi.string().required().min(2).max(200),
  product_id: Joi.string().required(),
  quantity: Joi.number().integer().positive().required(),
  workflow_id: Joi.string().required(),
  due_date: Joi.string().allow('').max(50),
  status: Joi.string().valid('pending', 'in-progress', 'completed', 'on-hold', 'cancelled').default('pending'),
  priority: Joi.string().valid('low', 'normal', 'high', 'urgent').default('normal'),
  notes: Joi.string().allow('').max(2000),
});

const orderStepUpdateSchema = Joi.object({
  status: Joi.string().required().valid('not-started', 'in-progress', 'completed', 'skipped'),
  notes: Joi.string().allow('').max(1000),
});

const nonConformanceSchema = Joi.object({
  title: Joi.string().required().min(5).max(200),
  description: Joi.string().required().min(10).max(2000),
  source: Joi.string().required().valid('internal-audit', 'external-audit', 'customer-complaint', 'process-monitoring', 'other'),
  severity: Joi.string().required().valid('minor', 'major', 'critical'),
  detected_by: Joi.string().required().max(200),
  detection_date: Joi.string().max(50).required(),
  status: Joi.string().valid('open', 'investigating', 'action-taken', 'closed').default('open'),
  root_cause: Joi.string().allow('').max(2000),
  corrective_action: Joi.string().allow('').max(2000),
});

const nonConformanceUpdateSchema = Joi.object({
  title: Joi.string().min(5).max(200),
  description: Joi.string().min(10).max(2000),
  source: Joi.string().valid('internal-audit', 'external-audit', 'customer-complaint', 'process-monitoring', 'other'),
  severity: Joi.string().valid('minor', 'major', 'critical'),
  detected_by: Joi.string().max(200),
  detection_date: Joi.string().allow('').max(50),
  status: Joi.string().valid('open', 'investigating', 'corrective_action', 'closed'),
  root_cause: Joi.string().allow('').max(2000),
  root_cause_method: Joi.string().valid('five_why', 'fishbone', 'fault_tree', 'other').allow('', null),
  corrective_action: Joi.string().allow('').max(2000),
  corrective_action_date: Joi.string().allow('', null).max(50),
  effectiveness_verified: Joi.boolean().allow(null),
  effectiveness_date: Joi.string().allow('', null).max(50),
  effectiveness_notes: Joi.string().allow('').max(2000),
  verified_by: Joi.string().allow('').max(200),
});

const actionSchema = Joi.object({
  title: Joi.string().required().min(5).max(200),
  description: Joi.string().required().min(10).max(2000),
  type: Joi.string().required().valid('corrective', 'preventive', 'improvement'),
  assigned_to: Joi.string().required().max(200),
  due_date: Joi.string().max(50).required(),
  priority: Joi.string().valid('low', 'medium', 'high', 'critical').default('medium'),
  status: Joi.string().valid('open', 'in-progress', 'completed', 'closed', 'cancelled').default('open'),
  completion_notes: Joi.string().allow('').max(2000),
});

const actionUpdateSchema = Joi.object({
  title: Joi.string().min(5).max(200),
  description: Joi.string().min(10).max(2000),
  type: Joi.string().valid('corrective', 'preventive', 'improvement'),
  assigned_to: Joi.string().max(200),
  due_date: Joi.string().allow('').max(50),
  priority: Joi.string().valid('low', 'medium', 'high', 'critical'),
  status: Joi.string().valid('open', 'in-progress', 'completed', 'closed', 'cancelled'),
  completion_notes: Joi.string().allow('').max(2000),
});

const productSchema = Joi.object({
  product_name: Joi.string().required().min(2).max(200),
  product_code: Joi.string().required().min(1).max(100),
  description: Joi.string().allow('').max(2000),
  workflow_id: Joi.string().allow('', null).max(200),
  status: Joi.string().valid('active', 'draft', 'discontinued').default('draft'),
});

const workflowSchema = Joi.object({
  name: Joi.string().required().min(2).max(200),
  description: Joi.string().allow('').max(2000),
  status: Joi.string().valid('active', 'draft', 'inactive', 'archived').default('draft'),
});

const workflowStepSchema = Joi.object({
  step_name: Joi.string().required().min(2).max(200),
  step_order: Joi.number().integer().positive().required(),
  description: Joi.string().allow('').max(2000),
  requires_inspection: Joi.boolean().default(false),
});

const purchaseOrderSchema = Joi.object({
  po_number: Joi.string().required().min(1).max(100),
  supplier_id: Joi.string().allow('').max(200),
  supplier_name: Joi.string().required().min(1).max(200),
  order_date: Joi.string().max(50).required(),
  expected_delivery_date: Joi.string().allow('', null).max(50),
  items: Joi.string().allow('').max(5000),
  total_value: Joi.number().min(0).allow(null),
  currency: Joi.string().max(10).default('GBP'),
  status: Joi.string().valid('draft', 'submitted', 'acknowledged', 'delivered', 'completed', 'cancelled').default('draft'),
  notes: Joi.string().allow('').max(2000),
  delivery_notes: Joi.string().allow('').max(2000),
  received_date: Joi.string().allow('', null).max(50),
  received_by: Joi.string().allow('').max(200),
});

const purchaseOrderUpdateSchema = Joi.object({
  po_number: Joi.string().min(1).max(100),
  supplier_id: Joi.string().allow('').max(200),
  supplier_name: Joi.string().min(1).max(200),
  order_date: Joi.string().allow('').max(50),
  expected_delivery_date: Joi.string().allow('', null).max(50),
  items: Joi.string().allow('').max(5000),
  total_value: Joi.number().min(0).allow(null),
  currency: Joi.string().max(10),
  status: Joi.string().valid('draft', 'submitted', 'acknowledged', 'delivered', 'completed', 'cancelled'),
  notes: Joi.string().allow('').max(2000),
  delivery_notes: Joi.string().allow('').max(2000),
  received_date: Joi.string().allow('', null).max(50),
  received_by: Joi.string().allow('').max(200),
});

const inspectionRecordSchema = Joi.object({
  order_id: Joi.string().required(),
  order_number: Joi.string().allow('').max(100),
  product_id: Joi.string().allow('', null).max(200),
  product_name: Joi.string().allow('').max(200),
  inspection_type: Joi.string().required().valid('receiving', 'in-process', 'final', 'dispatch'),
  inspection_date: Joi.string().required().max(50),
  inspector: Joi.string().required().max(200),
  quantity_inspected: Joi.number().integer().positive().required(),
  quantity_passed: Joi.number().integer().min(0).required(),
  quantity_failed: Joi.number().integer().min(0).default(0),
  result: Joi.string().required().valid('pass', 'fail', 'conditional-pass'),
  criteria: Joi.string().allow('').max(2000),
  findings: Joi.string().allow('').max(5000),
  disposition: Joi.string().valid('accept', 'reject', 'rework', 'hold').allow('', null),
  notes: Joi.string().allow('').max(2000),
});

module.exports = {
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
};
