const express = require('express');
const router = express.Router();
const trainingController = require('../../controllers/trainingController');
const { authenticate } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { uploadSingle } = require('../../middleware/upload');
const { trainingRecordSchema } = require('../../validators/trainingValidator');

router.use(authenticate);

router.get('/matrix', trainingController.getTrainingMatrix.bind(trainingController));
router.get('/records', trainingController.getAllTrainingRecords.bind(trainingController));
router.post('/records', uploadSingle, validate(trainingRecordSchema), trainingController.createTrainingRecord.bind(trainingController));
router.put('/records/:id', uploadSingle, trainingController.updateTrainingRecord.bind(trainingController));
router.delete('/records/:id', trainingController.deleteTrainingRecord.bind(trainingController));
router.get('/records/:id/certificate', trainingController.downloadCertificate.bind(trainingController));

module.exports = router;
