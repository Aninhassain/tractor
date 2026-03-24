const express = require('express');
const router = express.Router();
const {
  addUsageLog,
  getUsageByTractor,
  getAllUsageLogs,
  deleteUsageLog,
  getUsageTrends
} = require('../controllers/usageController');

// Trends route - must be before :tractorId
router.get('/stats/trends', getUsageTrends);

// Main routes
router.route('/')
  .get(getAllUsageLogs)
  .post(addUsageLog);

router.route('/:tractorId')
  .get(getUsageByTractor);

router.route('/log/:id')
  .delete(deleteUsageLog);

module.exports = router;
