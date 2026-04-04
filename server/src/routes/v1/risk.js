const express = require('express');
const router = express.Router();
const riskController = require('../../controllers/riskController');
const { authenticate } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { riskSchema, objectiveSchema, opportunitySchema, objectiveReadingSchema } = require('../../validators/riskValidator');

router.use(authenticate);

// Risks
router.get('/risks', riskController.getAllRisks.bind(riskController));
router.post('/risks', validate(riskSchema), riskController.createRisk.bind(riskController));
router.get('/risks/:id', riskController.getRiskById.bind(riskController));
router.put('/risks/:id', validate(riskSchema), riskController.updateRisk.bind(riskController));
router.delete('/risks/:id', riskController.deleteRisk.bind(riskController));

// Objectives
router.get('/objectives', riskController.getAllObjectives.bind(riskController));
router.post('/objectives', validate(objectiveSchema), riskController.createObjective.bind(riskController));
router.put('/objectives/:id', validate(objectiveSchema), riskController.updateObjective.bind(riskController));
router.delete('/objectives/:id', riskController.deleteObjective.bind(riskController));
// Objective readings (performance tracking)
router.get('/objectives/:id/readings', riskController.getObjectiveReadings.bind(riskController));
router.post('/objectives/:id/readings', validate(objectiveReadingSchema), riskController.createObjectiveReading.bind(riskController));
router.delete('/objectives/:id/readings/:readingId', riskController.deleteObjectiveReading.bind(riskController));

// Opportunities
router.get('/opportunities', riskController.getAllOpportunities.bind(riskController));
router.post('/opportunities', validate(opportunitySchema), riskController.createOpportunity.bind(riskController));
router.put('/opportunities/:id', validate(opportunitySchema), riskController.updateOpportunity.bind(riskController));
router.delete('/opportunities/:id', riskController.deleteOpportunity.bind(riskController));

module.exports = router;
