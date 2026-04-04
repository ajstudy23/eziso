const Joi = require('joi');

const qmsScopeSchema = Joi.object({
  qmsScope: Joi.string().allow('').max(5000),
  applicableStandards: Joi.string().allow('').max(200),
  certificationScope: Joi.string().allow('').max(5000),
  inclusions: Joi.string().allow('').max(5000),
  exclusions: Joi.string().allow('').max(5000),
  exclusionJustification: Joi.string().allow('').max(5000),
  geographicScope: Joi.string().allow('').max(1000),
  productServiceScope: Joi.string().allow('').max(1000),
  processesIncluded: Joi.string().allow('').max(5000),
  boundariesLimitations: Joi.string().allow('').max(5000),
});

const qualityPolicySchema = Joi.object({
  policyStatement: Joi.string().allow('').max(5000),
  commitments: Joi.string().allow('').max(5000),
  objectives: Joi.string().allow('').max(5000),
  customerFocus: Joi.string().allow('').max(5000),
  continuousImprovement: Joi.string().allow('').max(5000),
  complianceCommitment: Joi.string().allow('').max(5000),
  version: Joi.string().allow('').max(50),
  approvedBy: Joi.string().allow('').max(200),
  approvalDate: Joi.string().allow('', null).max(50),
  reviewDate: Joi.string().allow('', null).max(50),
  nextReviewDate: Joi.string().allow('', null).max(50),
  status: Joi.string().valid('draft', 'approved', 'under_review').default('draft'),
});

const swotItemSchema = Joi.object({
  id: Joi.alternatives().try(Joi.string(), Joi.number()),
  description: Joi.string().allow('').max(2000),
  impact: Joi.string().valid('low', 'medium', 'high').allow(''),
  createdAt: Joi.string().allow(''),
}).unknown(true);

const swotSchema = Joi.object({
  year: Joi.number().integer(),
  strengths: Joi.array().items(swotItemSchema).default([]),
  weaknesses: Joi.array().items(swotItemSchema).default([]),
  opportunities: Joi.array().items(swotItemSchema).default([]),
  threats: Joi.array().items(swotItemSchema).default([]),
});

const pestleItemSchema = Joi.object({
  id: Joi.alternatives().try(Joi.string(), Joi.number()),
  description: Joi.string().allow('').max(2000),
  impact: Joi.string().valid('low', 'medium', 'high').allow(''),
  trend: Joi.string().valid('improving', 'stable', 'declining').allow(''),
  createdAt: Joi.string().allow(''),
}).unknown(true);

const pestleSchema = Joi.object({
  year: Joi.number().integer(),
  political: Joi.array().items(pestleItemSchema).default([]),
  economic: Joi.array().items(pestleItemSchema).default([]),
  social: Joi.array().items(pestleItemSchema).default([]),
  technological: Joi.array().items(pestleItemSchema).default([]),
  legal: Joi.array().items(pestleItemSchema).default([]),
  environmental: Joi.array().items(pestleItemSchema).default([]),
});

const planningInfoSchema = Joi.object({
  risk_opportunity_approach: Joi.string().allow('').max(5000),
  objectives_approach: Joi.string().allow('').max(5000),
  change_management_approach: Joi.string().allow('').max(5000),
  planning_overview: Joi.string().allow('').max(5000),
});

module.exports = {
  qmsScopeSchema,
  qualityPolicySchema,
  swotSchema,
  pestleSchema,
  planningInfoSchema,
};
