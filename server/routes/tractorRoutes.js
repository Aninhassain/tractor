const express = require('express');
const router = express.Router();
const {
  getAllTractors,
  getTractorById,
  addTractor,
  updateTractor,
  deleteTractor,
  getDashboardStats
} = require('../controllers/tractorController');

// Dashboard stats - must be before :id route
router.get('/stats/dashboard', getDashboardStats);

// CRUD routes
router.route('/')
  .get(getAllTractors)
  .post(addTractor);

router.route('/:id')
  .get(getTractorById)
  .put(updateTractor)
  .delete(deleteTractor);

module.exports = router;
