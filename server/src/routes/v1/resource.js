const express = require('express');
const router = express.Router();
const resourceController = require('../../controllers/resourceController');
const { authenticate } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { uploadSingle } = require('../../middleware/upload');
const { equipmentSchema, calibrationSchema } = require('../../validators/resourceValidator');

router.use(authenticate);

// Equipment
router.get('/equipment', resourceController.getAllEquipment.bind(resourceController));
router.post('/equipment', validate(equipmentSchema), resourceController.createEquipment.bind(resourceController));
router.get('/equipment/:id/calibrations', resourceController.getEquipmentCalibrations.bind(resourceController));

// Calibrations
router.post('/calibrations', uploadSingle, validate(calibrationSchema), resourceController.createCalibration.bind(resourceController));
router.get('/calibrations/:id/certificate', resourceController.downloadCalibrationCertificate.bind(resourceController));

module.exports = router;
