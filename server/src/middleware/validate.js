const { ValidationError } = require('../utils/errors');
const ApiResponse = require('../utils/response');

/**
 * Parse JSON strings in FormData back to objects/arrays
 * FormData sends arrays/objects as JSON strings, so we need to parse them
 * Also handles empty strings appropriately based on field type
 */
const parseFormDataJSON = (data) => {
  const parsed = { ...data };

  // Fields that should convert empty string to null (dates and optional fields)
  const dateFields = ['approvalDate', 'reviewDate', 'nextReviewDate', 'effectiveDate', 'expiryDate'];
  const optionalReferenceFields = ['owner', 'approver', 'department', 'location', 'linkedDocs'];

  for (const key in parsed) {
    if (typeof parsed[key] === 'string') {
      // Convert empty strings to null for date fields and optional reference fields
      if (parsed[key] === '' && (dateFields.includes(key) || optionalReferenceFields.includes(key))) {
        parsed[key] = null;
        continue;
      }

      // Try to parse as JSON if it looks like JSON (arrays or objects)
      if ((parsed[key].startsWith('[') && parsed[key].endsWith(']')) ||
          (parsed[key].startsWith('{') && parsed[key].endsWith('}'))) {
        try {
          parsed[key] = JSON.parse(parsed[key]);
        } catch (e) {
          // If parsing fails, keep as string
        }
      }
    }
  }

  return parsed;
};

/**
 * Validation middleware factory
 * @param {Object} schema - Joi schema
 * @param {string} property - Request property to validate (body, query, params)
 */
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    // Parse JSON strings from FormData
    let dataToValidate = req[property];

    // Check if this is a multipart request by looking at content-type
    const isMultipart = req.headers['content-type']?.includes('multipart/form-data') ||
                        req.file !== undefined ||
                        req.files !== undefined;

    if (isMultipart) {
      // If this is a multipart request, parse JSON strings
      dataToValidate = parseFormDataJSON(dataToValidate);
    }

    const { error, value } = schema.validate(dataToValidate, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      const validationError = new ValidationError('Validation failed', details);
      return ApiResponse.error(res, validationError, req.requestId);
    }

    // Replace request data with validated & sanitized data
    req[property] = value;
    next();
  };
};

module.exports = validate;
