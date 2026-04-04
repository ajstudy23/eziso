const express = require('express');
const router = express.Router();
const peopleController = require('../../controllers/peopleController');
const { authenticate } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { staffSchema, organizationSchema } = require('../../validators/peopleValidator');

router.use(authenticate);

// Staff Register
router.get('/staff', peopleController.getAllStaff.bind(peopleController));
router.post('/staff', validate(staffSchema), peopleController.createStaff.bind(peopleController));
router.put('/staff/:id', validate(staffSchema), peopleController.updateStaff.bind(peopleController));
router.delete('/staff/:id', peopleController.deleteStaff.bind(peopleController));

// Organization Structure
router.get('/organization', peopleController.getOrganizationStructure.bind(peopleController));
router.post('/organization', validate(organizationSchema), peopleController.updateOrganizationStructure.bind(peopleController));

// Users
router.get('/users', peopleController.getAllUsers.bind(peopleController));

module.exports = router;
