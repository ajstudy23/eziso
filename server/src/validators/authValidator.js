const Joi = require('joi');

// Custom password validator with strength requirements
const passwordValidator = Joi.string()
  .required()
  .min(8)
  .max(128)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
  .messages({
    'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)',
    'string.min': 'Password must be at least 8 characters long',
    'string.max': 'Password cannot exceed 128 characters'
  });

const registerSchema = Joi.object({
  companyName: Joi.string()
    .required()
    .min(2)
    .max(100)
    .trim()
    .pattern(/^[a-zA-Z0-9\s\-&.,()]+$/)
    .messages({
      'string.pattern.base': 'Company name contains invalid characters',
      'string.min': 'Company name must be at least 2 characters',
      'string.max': 'Company name cannot exceed 100 characters'
    }),
  industry: Joi.string()
    .required()
    .min(2)
    .max(100)
    .trim()
    .messages({
      'string.min': 'Industry must be at least 2 characters',
      'string.max': 'Industry cannot exceed 100 characters'
    }),
  firstName: Joi.string()
    .required()
    .min(2)
    .max(50)
    .trim()
    .pattern(/^[a-zA-Z\s\-']+$/)
    .messages({
      'string.pattern.base': 'First name can only contain letters, spaces, hyphens, and apostrophes',
      'string.min': 'First name must be at least 2 characters',
      'string.max': 'First name cannot exceed 50 characters'
    }),
  lastName: Joi.string()
    .required()
    .min(2)
    .max(50)
    .trim()
    .pattern(/^[a-zA-Z\s\-']+$/)
    .messages({
      'string.pattern.base': 'Last name can only contain letters, spaces, hyphens, and apostrophes',
      'string.min': 'Last name must be at least 2 characters',
      'string.max': 'Last name cannot exceed 50 characters'
    }),
  email: Joi.string()
    .required()
    .email({ minDomainSegments: 2, tlds: { allow: true } })
    .lowercase()
    .trim()
    .max(255)
    .messages({
      'string.email': 'Please provide a valid email address',
      'string.max': 'Email cannot exceed 255 characters'
    }),
  password: passwordValidator,
});

const loginSchema = Joi.object({
  email: Joi.string().required().email().lowercase().trim(),
  password: Joi.string().required(),
});

module.exports = {
  registerSchema,
  loginSchema,
};
