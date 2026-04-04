const Joi = require('joi');

const companyInfoSchema = Joi.object({
  companyName: Joi.string()
    .required()
    .min(2)
    .max(100)
    .trim()
    .messages({
      'string.empty': 'Company name is required',
      'string.min': 'Company name must be at least 2 characters',
      'string.max': 'Company name cannot exceed 100 characters',
      'any.required': 'Company name is required',
    }),

  industry: Joi.string()
    .required()
    .min(2)
    .max(100)
    .trim()
    .messages({
      'string.empty': 'Industry is required',
      'string.min': 'Industry must be at least 2 characters',
      'string.max': 'Industry cannot exceed 100 characters',
      'any.required': 'Industry is required',
    }),

  location: Joi.string()
    .max(200)
    .trim()
    .allow('', null)
    .messages({
      'string.max': 'Location cannot exceed 200 characters',
    }),

  employees: Joi.number()
    .integer()
    .min(1)
    .max(1000000)
    .allow(null)
    .messages({
      'number.min': 'Number of employees must be at least 1',
      'number.max': 'Number of employees cannot exceed 1,000,000',
      'number.integer': 'Number of employees must be a whole number',
    }),

  yearEstablished: Joi.number()
    .integer()
    .min(1800)
    .max(new Date().getFullYear())
    .allow(null)
    .messages({
      'number.min': 'Year established cannot be before 1800',
      'number.max': `Year established cannot be in the future`,
      'number.integer': 'Year established must be a whole number',
    }),

  productsServices: Joi.string()
    .max(1000)
    .trim()
    .allow('', null)
    .messages({
      'string.max': 'Products & Services description cannot exceed 1000 characters',
    }),

  keyCustomers: Joi.string()
    .max(1000)
    .trim()
    .allow('', null)
    .messages({
      'string.max': 'Key customers description cannot exceed 1000 characters',
    }),

  facilitiesDescription: Joi.string()
    .max(2000)
    .trim()
    .allow('', null)
    .messages({
      'string.max': 'Facilities description cannot exceed 2000 characters',
    }),

  certifications: Joi.string()
    .max(500)
    .trim()
    .allow('', null)
    .messages({
      'string.max': 'Certifications cannot exceed 500 characters',
    }),
});

const paginationSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(100).default(50),
  nextToken: Joi.string().base64().allow(null),
});

module.exports = {
  companyInfoSchema,
  paginationSchema,
};
