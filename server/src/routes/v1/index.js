const express = require('express');
const router = express.Router();

// Import route modules
const authRoutes = require('./auth');
const adminRoutes = require('./admin');
const companyRoutes = require('./company');
const dashboardRoutes = require('./dashboard');
const planningRoutes = require('./planning');
const contextRoutes = require('./context');
const peopleRoutes = require('./people');
const riskRoutes = require('./risk');
const changeRoutes = require('./change');
const trainingRoutes = require('./training');
const resourceRoutes = require('./resource');
const operationsRoutes = require('./operations');
const supportRoutes = require('./support');

/**
 * v1 API Routes
 * Base path: /api/v1
 */

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/company', companyRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/planning', planningRoutes);
router.use('/context', contextRoutes);
router.use('/people', peopleRoutes);
router.use('/risk', riskRoutes);
router.use('/change', changeRoutes);
router.use('/training', trainingRoutes);
router.use('/resource', resourceRoutes);
router.use('/operations', operationsRoutes);
router.use('/support', supportRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

module.exports = router;
