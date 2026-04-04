const Joi = require('joi');

const riskSchema = Joi.object({
  // Frontend ISO 9001 risk register form fields
  source_of_risk: Joi.string().allow('').max(500),
  date_identified: Joi.string().allow(null, '').max(100),
  identified_hazard_risk: Joi.string().allow('').max(2000),
  current_controls: Joi.string().allow('').max(2000),
  likelihood: Joi.alternatives().try(
    Joi.number().integer().min(1).max(10),
    Joi.string().allow('')
  ),
  consequences: Joi.alternatives().try(
    Joi.number().integer().min(1).max(10),
    Joi.string().allow('')
  ),
  will_risk_be_pursued: Joi.string().allow('').max(100),
  objective: Joi.string().allow('').max(2000),
  date_set: Joi.string().allow(null, '').max(100),
  plan_to_achieve_objective: Joi.string().allow('').max(2000),
  required_resources: Joi.string().allow('').max(2000),
  responsibility: Joi.string().allow('').max(200),
  to_be_completed_by: Joi.string().allow(null, '').max(100),
  verification_of_completion: Joi.string().allow('').max(2000),
  completion_date: Joi.string().allow(null, '').max(100),
  review_date: Joi.string().allow(null, '').max(100),
  status: Joi.string().allow('').max(100),
  risk_level: Joi.string().allow('').max(100),
  risk_score: Joi.alternatives().try(Joi.number(), Joi.string().allow('')),
  // Legacy API field names
  description: Joi.string().allow('').max(1000),
  category: Joi.string().allow('').max(100),
  impact: Joi.alternatives().try(Joi.number().integer().min(1).max(5), Joi.string().allow('')),
  mitigation: Joi.string().allow('').max(2000),
  owner: Joi.string().allow('').max(200),
});

const objectiveSchema = Joi.object({
  // Frontend form fields
  objective_description: Joi.string().allow('').max(2000),
  linked_to_type: Joi.string().allow('').max(100),
  linked_to_id: Joi.string().allow('').max(200),
  target: Joi.string().allow('').max(500),
  deadline: Joi.string().allow(null, '').max(100),
  progress: Joi.alternatives().try(Joi.number().integer().min(0).max(100), Joi.string().allow('')),
  status: Joi.string().allow('').max(100),
  // Legacy API field names
  title: Joi.string().allow('').max(200),
  description: Joi.string().allow('').max(2000),
  target_date: Joi.string().allow(null, '').max(100),
  owner: Joi.string().allow('').max(200),
  kpi: Joi.string().allow('').max(500),
});

const opportunitySchema = Joi.object({
  // Frontend form fields
  source_of_opportunity: Joi.string().allow('').max(500),
  date_identified: Joi.string().allow(null, '').max(100),
  identified_opportunity: Joi.string().allow('').max(2000),
  cost_involved: Joi.string().allow('').max(500),
  time_involved: Joi.string().allow('').max(500),
  possible_risk_associated: Joi.string().allow('').max(2000),
  will_opportunity_be_pursued: Joi.string().allow('').max(100),
  objective: Joi.string().allow('').max(2000),
  date_set: Joi.string().allow(null, '').max(100),
  to_be_completed_by: Joi.string().allow(null, '').max(100),
  plan_to_achieve_objective: Joi.string().allow('').max(2000),
  required_resources: Joi.string().allow('').max(2000),
  responsibility: Joi.string().allow('').max(200),
  verification_of_completion: Joi.string().allow('').max(2000),
  status: Joi.string().allow('').max(100),
  // Legacy API field names
  description: Joi.string().allow('').max(1000),
  category: Joi.string().allow('').max(100),
  potential_benefit: Joi.string().allow('').max(2000),
  resources_required: Joi.string().allow('').max(2000),
  owner: Joi.string().allow('').max(200),
});

const objectiveReadingSchema = Joi.object({
  objective_id: Joi.string().required(),
  period: Joi.string().required().max(50),   // e.g. "2025-01", "Q1 2025"
  actual_value: Joi.string().required().max(200),
  target_value: Joi.string().allow('').max(200),
  met_target: Joi.boolean().allow(null),
  notes: Joi.string().allow('').max(2000),
});

module.exports = {
  riskSchema,
  objectiveSchema,
  opportunitySchema,
  objectiveReadingSchema,
};
