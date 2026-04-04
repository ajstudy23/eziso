const express = require('express');
const router = express.Router();
const companyController = require('../../controllers/companyController');
const { authenticate } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { companyInfoSchema } = require('../../validators/companyValidator');

/**
 * Company Routes
 * Base path: /api/v1/company
 */

// All routes require authentication
router.use(authenticate);

router.get('/', companyController.getCompanyInfo.bind(companyController));
router.put('/', validate(companyInfoSchema), companyController.updateCompanyInfo.bind(companyController));

module.exports = router;
