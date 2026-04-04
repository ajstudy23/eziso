const Joi = require('joi');

// Complete Document Schema based on ISO 9001:2015 Master Document Register
const documentSchema = Joi.object({
  // Document Identification
  docReference: Joi.string()
    .required()
    .pattern(/^[A-Z]{2,4}-\d{1,2}[A-Z]?-?.*$/)
    .max(50)
    .messages({
      'string.pattern.base': 'Document reference must follow format: SOP-4A, DOC-5B, FC-6A, etc.',
    }),

  docType: Joi.string()
    .required()
    .valid('SOP', 'WI', 'FORM', 'POLICY', 'PROCEDURE', 'FLOWCHART', 'SPREADSHEET', 'RECORD', 'TEMPLATE', 'DOC', 'OTHER')
    .messages({
      'any.only': 'Document type must be one of: SOP, WI, FORM, POLICY, PROCEDURE, FLOWCHART, SPREADSHEET, RECORD, TEMPLATE, DOC, OTHER',
    }),

  // ISO Section Mapping
  section: Joi.string()
    .valid('0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10')
    .required()
    .messages({
      'any.only': 'Section must be 0-10 corresponding to ISO 9001:2015 clauses',
    }),

  sections: Joi.array()
    .items(Joi.string().valid('0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'))
    .min(1)
    .default((parent) => [parent.section])
    .messages({
      'array.min': 'At least one section must be specified',
    }),

  // Document Details
  title: Joi.string()
    .required()
    .min(3)
    .max(500)
    .trim()
    .messages({
      'string.min': 'Title must be at least 3 characters',
      'string.max': 'Title cannot exceed 500 characters',
    }),

  description: Joi.string()
    .allow('')
    .max(2000)
    .trim(),

  // Version Control
  version: Joi.string()
    .required()
    .pattern(/^\d+(\.\d+)?$/)
    .max(20)
    .messages({
      'string.pattern.base': 'Version must be in format: 1, 1.0, 2.5, etc.',
    }),

  // Ownership & Responsibility
  author: Joi.string()
    .required()
    .min(2)
    .max(200)
    .trim(),

  owner: Joi.string()
    .allow('', null)
    .max(200)
    .trim(),

  approver: Joi.string()
    .allow('', null)
    .max(200)
    .trim(),

  // Status & Dates
  status: Joi.string()
    .valid('draft', 'under-review', 'approved', 'obsolete', 'archived')
    .default('draft'),

  approvalDate: Joi.date()
    .iso()
    .allow(null),

  reviewDate: Joi.date()
    .iso()
    .allow(null),

  nextReviewDate: Joi.date()
    .iso()
    .allow(null)
    .greater(Joi.ref('reviewDate'))
    .messages({
      'date.greater': 'Next review date must be after review date',
    }),

  effectiveDate: Joi.date()
    .iso()
    .allow(null),

  // File Information (populated by backend)
  fileUrl: Joi.string()
    .uri()
    .allow('')
    .max(1000),

  fileName: Joi.string()
    .allow('')
    .max(255),

  fileSize: Joi.number()
    .integer()
    .min(0)
    .allow(null),

  mimeType: Joi.string()
    .allow('')
    .max(100),

  s3Key: Joi.string()
    .allow('')
    .max(500),

  // Additional Metadata
  tags: Joi.array()
    .items(Joi.string().max(50))
    .max(20)
    .default([]),

  category: Joi.string()
    .allow('')
    .max(100),

  department: Joi.string()
    .allow('')
    .max(100),

  confidential: Joi.boolean()
    .default(false),

  notes: Joi.string()
    .allow('')
    .max(5000),
});

const supplierSchema = Joi.object({
  // Frontend form field names
  supplier_name: Joi.string().allow('').max(200),
  contact_person: Joi.string().allow('').max(200),
  email: Joi.string().email().allow('').max(200),
  phone: Joi.string().allow('').max(50),
  address: Joi.string().allow('').max(500),
  products_supplied: Joi.string().allow('').max(1000),
  quality_rating: Joi.string().allow('').max(50),
  on_time_delivery: Joi.number().integer().min(0).max(100),
  notes: Joi.string().allow('').max(2000),
  status: Joi.string().allow('').max(50),
  // Legacy/alternative field names
  name: Joi.string().allow('').max(200),
  products_services: Joi.string().allow('').max(1000),
  rating: Joi.number().integer().min(1).max(5),
});

const auditSchema = Joi.object({
  audit_type: Joi.string().required().valid('internal', 'external', 'supplier', 'certification'),
  audit_date: Joi.string().allow('', null).max(50),
  planned_date: Joi.string().allow(null, '').max(50),
  auditor: Joi.string().allow('').max(200),
  auditor_id: Joi.string().allow('').max(200),
  auditor_name: Joi.string().allow('').max(200),
  scope: Joi.string().required().max(1000),
  audit_areas: Joi.string().allow('').max(5000),
  findings_summary: Joi.string().allow('').max(5000),
  findings_count: Joi.number().integer().min(0).default(0),
  status: Joi.string().valid('planned', 'in_progress', 'in-progress', 'completed', 'cancelled', 'report-issued').default('planned'),
  next_audit_date: Joi.string().allow('', null).max(50),
});

const auditFindingSchema = Joi.object({
  finding_type: Joi.string().required().valid('non_conformity_major', 'non_conformity_minor', 'observation', 'opportunity_for_improvement'),
  clause: Joi.string().allow('').max(200),
  description: Joi.string().required().max(5000),
  evidence: Joi.string().allow('').max(5000),
  corrective_action: Joi.string().allow('').max(5000),
  due_date: Joi.string().allow('', null).max(50),
  status: Joi.string().valid('open', 'in_progress', 'closed').default('open'),
});

const managementReviewSchema = Joi.object({
  review_date: Joi.string().required().max(50),
  chairperson: Joi.string().allow('').max(200),
  attendees: Joi.alternatives().try(
    Joi.array().items(Joi.string().max(200)),
    Joi.string().allow('').max(2000)
  ).default(''),
  agenda: Joi.string().allow('').max(5000),
  review_inputs: Joi.object().pattern(Joi.string(), Joi.string().allow('').max(5000)).default({}),
  decisions: Joi.string().allow('').max(5000),
  actions: Joi.string().allow('').max(5000),
  action_items: Joi.string().allow('').max(5000),
  status: Joi.string().valid('planned', 'scheduled', 'in_progress', 'in-progress', 'completed').default('planned'),
  next_review_date: Joi.string().allow('', null).max(50),
  notes: Joi.string().allow('').max(5000),
});

const communicationSchema = Joi.object({
  what: Joi.string().required().min(2).max(500),
  when: Joi.string().required().min(2).max(500),
  with_whom: Joi.string().required().min(2).max(500),
  how: Joi.string().required().min(2).max(500),
  who: Joi.string().required().min(2).max(500),
  type: Joi.string().valid('Internal', 'External', 'Both').default('Internal'),
});

const scarSchema = Joi.object({
  supplier_id: Joi.string().required(),
  supplier_name: Joi.string().required().max(200),
  scar_number: Joi.string().required().max(100),
  issue_date: Joi.string().required().max(50),
  due_date: Joi.string().allow('', null).max(50),
  severity: Joi.string().valid('minor', 'major', 'critical').default('minor'),
  description: Joi.string().required().min(10).max(5000),
  root_cause: Joi.string().allow('').max(5000),
  corrective_action: Joi.string().allow('').max(5000),
  preventive_action: Joi.string().allow('').max(5000),
  status: Joi.string().valid('open', 'in-progress', 'closed', 'rejected').default('open'),
  closed_date: Joi.string().allow('', null).max(50),
  notes: Joi.string().allow('').max(2000),
});

const customerFeedbackSchema = Joi.object({
  customer_name: Joi.string().required().min(2).max(200),
  date: Joi.string().required().max(50),
  type: Joi.string().required().valid('complaint', 'compliment', 'enquiry', 'return', 'survey'),
  rating: Joi.number().integer().min(1).max(5).allow(null),
  description: Joi.string().required().min(5).max(5000),
  product_service: Joi.string().allow('').max(200),
  resolution: Joi.string().allow('').max(5000),
  resolved_date: Joi.string().allow('', null).max(50),
  status: Joi.string().valid('open', 'in-progress', 'resolved', 'closed').default('open'),
  notes: Joi.string().allow('').max(2000),
});

const auditProgrammeSchema = Joi.object({
  year: Joi.number().integer().min(2020).max(2050).required(),
  clause: Joi.string().required().max(200),
  planned_month: Joi.string().required().valid('January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'),
  planned_auditor: Joi.string().allow('').max(200),
  audit_scope: Joi.string().allow('').max(1000),
  status: Joi.string().valid('planned', 'completed', 'deferred', 'cancelled').default('planned'),
  linked_audit_id: Joi.string().allow('', null).max(200),
  notes: Joi.string().allow('').max(2000),
});

module.exports = {
  documentSchema,
  supplierSchema,
  auditSchema,
  auditFindingSchema,
  managementReviewSchema,
  communicationSchema,
  scarSchema,
  customerFeedbackSchema,
  auditProgrammeSchema,
};
