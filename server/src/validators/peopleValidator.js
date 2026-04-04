const Joi = require('joi');

const staffSchema = Joi.object({
  // Frontend form field names
  employee_name: Joi.string().allow('').max(200),
  position: Joi.string().allow('').max(200),
  reports_to_staff_id: Joi.alternatives().try(Joi.number().integer().allow(null), Joi.string().allow('').allow(null)),
  start_date: Joi.string().allow(null, '').max(100),
  end_date: Joi.string().allow(null, '').max(100),
  duties_description: Joi.string().allow('').max(2000),
  responsibilities: Joi.string().allow('').max(2000),
  leadership_responsibilities: Joi.string().allow('').max(2000),
  // Legacy API field names
  name: Joi.string().allow('').max(200),
  department: Joi.string().allow('').max(200),
  email: Joi.string().email().allow('').max(200),
  phone: Joi.string().allow('').max(50),
  qualifications: Joi.string().allow('').max(1000),
});

const organizationSchema = Joi.object({
  position: Joi.string().allow('').max(200),
  reports_to: Joi.string().allow('').max(200),
  responsibilities: Joi.string().allow('').max(1000),
  authority: Joi.string().allow('').max(1000),
  level: Joi.number().integer().min(1).max(10),
});

module.exports = {
  staffSchema,
  organizationSchema,
};
