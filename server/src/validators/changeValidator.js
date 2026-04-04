const Joi = require('joi');

const changeRequestSchema = Joi.object({
  change_title: Joi.string().required().min(2).max(200),
  change_description: Joi.string().required().min(2).max(2000),
  reason_for_change: Joi.string().required().min(2).max(2000),
  affected_areas: Joi.string().allow('').max(2000),
  impact_assessment: Joi.string().allow('').max(2000),
  implementation_plan: Joi.string().allow('').max(2000),
  request_date: Joi.string().allow('').max(50),
  target_completion_date: Joi.string().allow('').max(50),
  actual_completion_date: Joi.string().allow('').max(50),
  approval_notes: Joi.string().allow('').max(2000),
  priority: Joi.string().valid('low', 'medium', 'high', 'critical').default('medium'),
  status: Joi.string().valid('draft', 'submitted', 'under_review', 'under-review', 'approved', 'rejected', 'implemented').default('submitted'),
});

const changeRequestUpdateSchema = Joi.object({
  change_title: Joi.string().min(2).max(200),
  change_description: Joi.string().min(2).max(2000),
  reason_for_change: Joi.string().min(2).max(2000),
  affected_areas: Joi.string().allow('').max(2000),
  impact_assessment: Joi.string().allow('').max(2000),
  implementation_plan: Joi.string().allow('').max(2000),
  request_date: Joi.string().allow('').max(50),
  target_completion_date: Joi.string().allow('').max(50),
  actual_completion_date: Joi.string().allow('').max(50),
  approval_notes: Joi.string().allow('').max(2000),
  priority: Joi.string().valid('low', 'medium', 'high', 'critical'),
  status: Joi.string().valid('draft', 'submitted', 'under_review', 'under-review', 'approved', 'rejected', 'implemented'),
});

module.exports = {
  changeRequestSchema,
  changeRequestUpdateSchema,
};
