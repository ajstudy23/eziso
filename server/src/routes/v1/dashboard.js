const express = require('express');
const router = express.Router();
const dashboardController = require('../../controllers/dashboardController');
const { authenticate } = require('../../middleware/auth');

router.use(authenticate);

router.get('/stats', dashboardController.getStats.bind(dashboardController));
router.get('/recent-orders', dashboardController.getRecentOrders.bind(dashboardController));
router.get('/notifications', dashboardController.getNotifications.bind(dashboardController));
router.get('/alerts', dashboardController.getAlerts.bind(dashboardController));

module.exports = router;
