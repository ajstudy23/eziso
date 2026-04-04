const Joi = require('joi');

const interestedPartySchema = Joi.object({
  // Frontend form field names
  party_name: Joi.string().allow('').max(200),
  party_type: Joi.string().allow('').max(100),
  needs: Joi.alternatives().try(Joi.array().items(Joi.string()), Joi.string().allow('')),
  expectations: Joi.alternatives().try(Joi.array().items(Joi.string()), Joi.string().allow('')),
  importance: Joi.string().allow('').max(100),
  communication_method: Joi.string().allow('').max(200),
  communication_frequency: Joi.string().allow('').max(100),
  // Legacy/alternative field names
  name: Joi.string().allow('').max(200),
  type: Joi.string().allow('').max(100),
  requirements: Joi.string().allow('').max(1000),
  impact: Joi.string().allow('').max(100),
});

const contextInfoSchema = Joi.object({
  internal_issues: Joi.string().allow('').max(5000),
  external_issues: Joi.string().allow('').max(5000),
  analysis: Joi.string().allow('').max(5000),
  interested_parties: Joi.string().allow('').max(5000),
  qms_scope: Joi.string().allow('').max(5000),
  processes: Joi.string().allow('').max(5000),
});

const leadershipInfoSchema = Joi.object({
  leadership_commitment: Joi.string().allow('').max(5000),
  quality_policy_ref: Joi.string().allow('').max(5000),
  roles_responsibilities: Joi.string().allow('').max(5000),
});

module.exports = {
  interestedPartySchema,
  contextInfoSchema,
  leadershipInfoSchema,
};
