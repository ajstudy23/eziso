const express = require('express');
const router = express.Router();
const changeController = require('../../controllers/changeController');
const { authenticate } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { changeRequestSchema, changeRequestUpdateSchema } = require('../../validators/changeValidator');

router.use(authenticate);

router.get('/', changeController.getAllChangeRequests.bind(changeController));
router.post('/', validate(changeRequestSchema), changeController.createChangeRequest.bind(changeController));
router.put('/:id', validate(changeRequestUpdateSchema), changeController.updateChangeRequest.bind(changeController));
router.delete('/:id', changeController.deleteChangeRequest.bind(changeController));

module.exports = router;
