const Tractor = require('../models/Tractor');
const Usage = require('../models/Usage');
const { calculateTractorHealth } = require('../utils/healthCalculator');

/**
 * @desc    Get all tractors
 * @route   GET /api/tractors
 * @access  Public
 */
const getAllTractors = async (req, res) => {
  try {
    const tractors = await Tractor.find().sort({ createdAt: -1 });

    // Calculate health for each tractor
    const tractorsWithHealth = await Promise.all(
      tractors.map(async (tractor) => {
        const usageLogs = await Usage.find({ tractorId: tractor._id })
          .sort({ date: -1 })
          .limit(30); // Last 30 logs

        const healthInfo = calculateTractorHealth(tractor, usageLogs);

        return {
          ...tractor.toObject(),
          healthScore: healthInfo.healthScore,
          healthStatus: healthInfo.status,
          recommendations: healthInfo.recommendations
        };
      })
    );

    res.status(200).json({
      success: true,
      count: tractorsWithHealth.length,
      data: tractorsWithHealth
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching tractors',
      error: error.message
    });
  }
};

/**
 * @desc    Get single tractor by ID
 * @route   GET /api/tractors/:id
 * @access  Public
 */
const getTractorById = async (req, res) => {
  try {
    const tractor = await Tractor.findById(req.params.id);

    if (!tractor) {
      return res.status(404).json({
        success: false,
        message: 'Tractor not found'
      });
    }

    // Get usage logs and calculate health
    const usageLogs = await Usage.find({ tractorId: tractor._id })
      .sort({ date: -1 })
      .limit(30);

    const healthInfo = calculateTractorHealth(tractor, usageLogs);
    const stats = await Usage.getTractorStats(tractor._id);

    res.status(200).json({
      success: true,
      data: {
        ...tractor.toObject(),
        healthScore: healthInfo.healthScore,
        healthStatus: healthInfo.status,
        recommendations: healthInfo.recommendations,
        deductions: healthInfo.deductions,
        stats
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching tractor',
      error: error.message
    });
  }
};

/**
 * @desc    Add new tractor
 * @route   POST /api/tractors
 * @access  Public
 */
const addTractor = async (req, res) => {
  try {
    const { name, model, purchaseDate, lastServiceDate } = req.body;

    const tractor = await Tractor.create({
      name,
      model,
      purchaseDate,
      lastServiceDate: lastServiceDate || purchaseDate
    });

    res.status(201).json({
      success: true,
      message: 'Tractor added successfully',
      data: tractor
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error adding tractor',
      error: error.message
    });
  }
};

/**
 * @desc    Update tractor
 * @route   PUT /api/tractors/:id
 * @access  Public
 */
const updateTractor = async (req, res) => {
  try {
    const { name, model, purchaseDate, lastServiceDate, status } = req.body;

    const tractor = await Tractor.findByIdAndUpdate(
      req.params.id,
      { name, model, purchaseDate, lastServiceDate, status },
      { new: true, runValidators: true }
    );

    if (!tractor) {
      return res.status(404).json({
        success: false,
        message: 'Tractor not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Tractor updated successfully',
      data: tractor
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating tractor',
      error: error.message
    });
  }
};

/**
 * @desc    Delete tractor
 * @route   DELETE /api/tractors/:id
 * @access  Public
 */
const deleteTractor = async (req, res) => {
  try {
    const tractor = await Tractor.findByIdAndDelete(req.params.id);

    if (!tractor) {
      return res.status(404).json({
        success: false,
        message: 'Tractor not found'
      });
    }

    // Also delete associated usage logs
    await Usage.deleteMany({ tractorId: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Tractor and associated usage logs deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting tractor',
      error: error.message
    });
  }
};

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/tractors/stats/dashboard
 * @access  Public
 */
const getDashboardStats = async (req, res) => {
  try {
    const totalTractors = await Tractor.countDocuments();
    const tractors = await Tractor.find();

    // Calculate health for all tractors
    let totalHealthScore = 0;
    let criticalCount = 0;
    let warningCount = 0;
    let healthyCount = 0;

    const tractorHealthData = await Promise.all(
      tractors.map(async (tractor) => {
        const usageLogs = await Usage.find({ tractorId: tractor._id })
          .sort({ date: -1 })
          .limit(30);

        const healthInfo = calculateTractorHealth(tractor, usageLogs);
        totalHealthScore += healthInfo.healthScore;

        if (healthInfo.status === 'Critical') criticalCount++;
        else if (healthInfo.status === 'Warning') warningCount++;
        else healthyCount++;

        return {
          tractorId: tractor._id,
          name: tractor.name,
          healthScore: healthInfo.healthScore,
          status: healthInfo.status
        };
      })
    );

    const avgHealthScore = totalTractors > 0 ? Math.round(totalHealthScore / totalTractors) : 0;

    // Get recent usage data for charts
    const recentUsage = await Usage.find()
      .sort({ date: -1 })
      .limit(100)
      .populate('tractorId', 'name');

    // Aggregate usage by date for chart
    const usageByDate = await Usage.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          totalHours: { $sum: '$hoursUsed' },
          totalFuel: { $sum: '$fuelConsumed' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      { $limit: 30 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalTractors,
        avgHealthScore,
        activeAlerts: criticalCount + warningCount,
        criticalCount,
        warningCount,
        healthyCount,
        tractorHealthData,
        usageByDate,
        recentUsage: recentUsage.slice(0, 10)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard stats',
      error: error.message
    });
  }
};

module.exports = {
  getAllTractors,
  getTractorById,
  addTractor,
  updateTractor,
  deleteTractor,
  getDashboardStats
};
