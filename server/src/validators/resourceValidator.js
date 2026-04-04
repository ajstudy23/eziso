const Joi = require('joi');

const equipmentSchema = Joi.object({
  name: Joi.string().required().min(2).max(200),
  equipment_id: Joi.string().required().min(2).max(100),
  type: Joi.string().required().max(200),
  location: Joi.string().allow('').max(200),
  calibration_required: Joi.boolean().default(false),
  calibration_frequency_days: Joi.number().integer().positive(),
  last_calibration: Joi.string().allow('').max(50),
  next_calibration: Joi.string().allow('').max(50),
  status: Joi.string().valid('operational', 'maintenance', 'out-of-service').default('operational'),
});

const calibrationSchema = Joi.object({
  equipment_id: Joi.string().required(),
  calibration_date: Joi.string().required().max(50),
  calibrated_by: Joi.string().required().max(200),
  next_calibration_date: Joi.string().allow('').max(50),
  result: Joi.string().required().valid('pass', 'fail', 'adjusted'),
  certificate_number: Joi.string().allow('').max(100),
  notes: Joi.string().allow('').max(1000),
});

module.exports = {
  equipmentSchema,
  calibrationSchema,
};
