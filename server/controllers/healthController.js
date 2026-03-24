const { calculateHealth, calculateTractorHealth } = require('../utils/healthCalculator');
const Tractor = require('../models/Tractor');
const Usage = require('../models/Usage');

/**
 * @desc    Calculate health score from input parameters
 * @route   POST /api/health
 * @access  Public
 */
const calculateHealthScore = async (req, res) => {
  try {
    const { usageHours, fuel, lastServiceDays } = req.body;

    // Validate required fields
    if (usageHours === undefined || fuel === undefined || lastServiceDays === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: usageHours, fuel, lastServiceDays'
      });
    }

    // Validate numeric values
    if (isNaN(usageHours) || isNaN(fuel) || isNaN(lastServiceDays)) {
      return res.status(400).json({
        success: false,
        message: 'All values must be numbers'
      });
    }

    const healthResult = calculateHealth({
      usageHours: Number(usageHours),
      fuel: Number(fuel),
      lastServiceDays: Number(lastServiceDays)
    });

    res.status(200).json({
      success: true,
      healthScore: healthResult.healthScore,
      status: healthResult.status,
      deductions: healthResult.deductions,
      recommendations: healthResult.recommendations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error calculating health score',
      error: error.message
    });
  }
};

/**
 * @desc    Calculate health for a specific tractor
 * @route   GET /api/health/tractor/:id
 * @access  Public
 */
const getTractorHealth = async (req, res) => {
  try {
    const tractor = await Tractor.findById(req.params.id);

    if (!tractor) {
      return res.status(404).json({
        success: false,
        message: 'Tractor not found'
      });
    }

    // Get recent usage logs
    const usageLogs = await Usage.find({ tractorId: tractor._id })
      .sort({ date: -1 })
      .limit(30);

    const healthResult = calculateTractorHealth(tractor, usageLogs);

    // Update tractor health in database
    tractor.healthScore = healthResult.healthScore;
    tractor.healthStatus = healthResult.status;
    await tractor.save();

    res.status(200).json({
      success: true,
      data: {
        tractorId: tractor._id,
        tractorName: tractor.name,
        healthScore: healthResult.healthScore,
        status: healthResult.status,
        deductions: healthResult.deductions,
        recommendations: healthResult.recommendations
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error calculating tractor health',
      error: error.message
    });
  }
};

/**
 * @desc    Get health overview for all tractors
 * @route   GET /api/health/overview
 * @access  Public
 */
const getHealthOverview = async (req, res) => {
  try {
    const tractors = await Tractor.find();

    const healthOverview = await Promise.all(
      tractors.map(async (tractor) => {
        const usageLogs = await Usage.find({ tractorId: tractor._id })
          .sort({ date: -1 })
          .limit(30);

        const healthResult = calculateTractorHealth(tractor, usageLogs);

        return {
          tractorId: tractor._id,
          name: tractor.name,
          model: tractor.model,
          healthScore: healthResult.healthScore,
          status: healthResult.status,
          recommendations: healthResult.recommendations
        };
      })
    );

    // Sort by health score (critical first)
    healthOverview.sort((a, b) => a.healthScore - b.healthScore);

    // Summary statistics
    const summary = {
      total: healthOverview.length,
      healthy: healthOverview.filter(t => t.status === 'Healthy').length,
      warning: healthOverview.filter(t => t.status === 'Warning').length,
      critical: healthOverview.filter(t => t.status === 'Critical').length,
      averageScore: healthOverview.length > 0
        ? Math.round(healthOverview.reduce((sum, t) => sum + t.healthScore, 0) / healthOverview.length)
        : 0
    };

    res.status(200).json({
      success: true,
      summary,
      data: healthOverview
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching health overview',
      error: error.message
    });
  }
};

/**
 * @desc    Get maintenance alerts (critical and warning tractors)
 * @route   GET /api/health/alerts
 * @access  Public
 */
const getMaintenanceAlerts = async (req, res) => {
  try {
    const tractors = await Tractor.find();

    const alerts = [];

    for (const tractor of tractors) {
      const usageLogs = await Usage.find({ tractorId: tractor._id })
        .sort({ date: -1 })
        .limit(30);

      const healthResult = calculateTractorHealth(tractor, usageLogs);

      if (healthResult.status !== 'Healthy') {
        alerts.push({
          tractorId: tractor._id,
          name: tractor.name,
          model: tractor.model,
          healthScore: healthResult.healthScore,
          status: healthResult.status,
          deductions: healthResult.deductions,
          recommendations: healthResult.recommendations,
          priority: healthResult.status === 'Critical' ? 1 : 2
        });
      }
    }

    // Sort by priority (critical first)
    alerts.sort((a, b) => a.priority - b.priority || a.healthScore - b.healthScore);

    res.status(200).json({
      success: true,
      alertCount: alerts.length,
      data: alerts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching maintenance alerts',
      error: error.message
    });
  }
};

module.exports = {
  calculateHealthScore,
  getTractorHealth,
  getHealthOverview,
  getMaintenanceAlerts
};
