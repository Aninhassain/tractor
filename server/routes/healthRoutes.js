const express = require('express');
const router = express.Router();
const {
  calculateHealthScore,
  getTractorHealth,
  getHealthOverview,
  getMaintenanceAlerts
} = require('../controllers/healthController');

// Calculate health from input
router.post('/', calculateHealthScore);

// Get health overview
router.get('/overview', getHealthOverview);

// Get maintenance alerts
router.get('/alerts', getMaintenanceAlerts);

// Get specific tractor health
router.get('/tractor/:id', getTractorHealth);

module.exports = router;
