const express = require('express');
const router = express.Router();
const planningController = require('../../controllers/planningController');
const { authenticate } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const {
  qmsScopeSchema,
  qualityPolicySchema,
  swotSchema,
  pestleSchema,
  planningInfoSchema,
} = require('../../validators/planningValidator');

router.use(authenticate);

// QMS Scope
router.get('/qms-scope', planningController.getQMSScope.bind(planningController));
router.post('/qms-scope', validate(qmsScopeSchema), planningController.updateQMSScope.bind(planningController));

// Quality Policy
router.get('/quality-policy', planningController.getQualityPolicy.bind(planningController));
router.post('/quality-policy', validate(qualityPolicySchema), planningController.updateQualityPolicy.bind(planningController));

// SWOT Analysis
router.get('/swot', planningController.getAllSWOT.bind(planningController));
router.post('/swot', validate(swotSchema), planningController.createSWOT.bind(planningController));

// PESTLE Analysis
router.get('/pestle', planningController.getAllPESTLE.bind(planningController));
router.post('/pestle', validate(pestleSchema), planningController.createPESTLE.bind(planningController));

// Planning Information
router.get('/info', planningController.getPlanningInfo.bind(planningController));
router.post('/info', validate(planningInfoSchema), planningController.updatePlanningInfo.bind(planningController));

module.exports = router;
