const Joi = require('joi');

const trainingRecordSchema = Joi.object({
  staff_id: Joi.string().required(),
  training_name: Joi.string().required().min(3).max(200),
  training_type: Joi.string().required().valid('internal', 'external', 'online', 'certification'),
  trainer: Joi.string().allow('').max(200),
  date: Joi.string().max(50).required(),
  duration_hours: Joi.number().positive(),
  effectiveness: Joi.string().valid('poor', 'fair', 'good', 'excellent'),
  certificate_number: Joi.string().allow('').max(200),
  expiry_date: Joi.string().allow('', null).max(50),
  notes: Joi.string().allow('').max(1000),
});

module.exports = {
  trainingRecordSchema,
};
