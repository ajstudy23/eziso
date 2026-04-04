const express = require('express');
const router = express.Router();
const contextController = require('../../controllers/contextController');
const { authenticate } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const {
  interestedPartySchema,
  contextInfoSchema,
  leadershipInfoSchema,
} = require('../../validators/contextValidator');

router.use(authenticate);

// Interested Parties
router.get('/interested-parties', contextController.getAllInterestedParties.bind(contextController));
router.post('/interested-parties', validate(interestedPartySchema), contextController.createInterestedParty.bind(contextController));
router.put('/interested-parties/:id', validate(interestedPartySchema), contextController.updateInterestedParty.bind(contextController));
router.delete('/interested-parties/:id', contextController.deleteInterestedParty.bind(contextController));

// Context Information
router.get('/info', contextController.getContextInfo.bind(contextController));
router.post('/info', validate(contextInfoSchema), contextController.updateContextInfo.bind(contextController));

// Leadership Information
router.get('/leadership', contextController.getLeadershipInfo.bind(contextController));
router.post('/leadership', validate(leadershipInfoSchema), contextController.updateLeadershipInfo.bind(contextController));

module.exports = router;
