const Usage = require('../models/Usage');
const Tractor = require('../models/Tractor');

/**
 * @desc    Add usage log
 * @route   POST /api/usage
 * @access  Public
 */
const addUsageLog = async (req, res) => {
  try {
    const { tractorId, hoursUsed, fuelConsumed, date, operator, notes } = req.body;

    // Verify tractor exists
    const tractor = await Tractor.findById(tractorId);
    if (!tractor) {
      return res.status(404).json({
        success: false,
        message: 'Tractor not found'
      });
    }

    // Create usage log
    const usageLog = await Usage.create({
      tractorId,
      hoursUsed,
      fuelConsumed,
      date: date || new Date(),
      operator,
      notes
    });

    // Update tractor totals
    tractor.totalUsageHours += hoursUsed;
    tractor.totalFuelConsumed += fuelConsumed;
    await tractor.save();

    res.status(201).json({
      success: true,
      message: 'Usage log added successfully',
      data: usageLog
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
      message: 'Error adding usage log',
      error: error.message
    });
  }
};

/**
 * @desc    Get usage history for a tractor
 * @route   GET /api/usage/:tractorId
 * @access  Public
 */
const getUsageByTractor = async (req, res) => {
  try {
    const { tractorId } = req.params;
    const { startDate, endDate, limit = 50 } = req.query;

    // Build query
    let query = { tractorId };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const usageLogs = await Usage.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .populate('tractorId', 'name model');

    // Calculate statistics
    const stats = await Usage.getTractorStats(tractorId);

    res.status(200).json({
      success: true,
      count: usageLogs.length,
      stats,
      data: usageLogs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching usage history',
      error: error.message
    });
  }
};

/**
 * @desc    Get all usage logs
 * @route   GET /api/usage
 * @access  Public
 */
const getAllUsageLogs = async (req, res) => {
  try {
    const { startDate, endDate, limit = 100 } = req.query;

    let query = {};

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const usageLogs = await Usage.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .populate('tractorId', 'name model');

    // Aggregate totals
    const totals = await Usage.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalHours: { $sum: '$hoursUsed' },
          totalFuel: { $sum: '$fuelConsumed' },
          avgHours: { $avg: '$hoursUsed' },
          avgFuel: { $avg: '$fuelConsumed' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      count: usageLogs.length,
      totals: totals[0] || { totalHours: 0, totalFuel: 0, avgHours: 0, avgFuel: 0 },
      data: usageLogs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching usage logs',
      error: error.message
    });
  }
};

/**
 * @desc    Delete usage log
 * @route   DELETE /api/usage/:id
 * @access  Public
 */
const deleteUsageLog = async (req, res) => {
  try {
    const usageLog = await Usage.findById(req.params.id);

    if (!usageLog) {
      return res.status(404).json({
        success: false,
        message: 'Usage log not found'
      });
    }

    // Update tractor totals
    const tractor = await Tractor.findById(usageLog.tractorId);
    if (tractor) {
      tractor.totalUsageHours = Math.max(0, tractor.totalUsageHours - usageLog.hoursUsed);
      tractor.totalFuelConsumed = Math.max(0, tractor.totalFuelConsumed - usageLog.fuelConsumed);
      await tractor.save();
    }

    await Usage.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Usage log deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting usage log',
      error: error.message
    });
  }
};

/**
 * @desc    Get usage statistics and trends
 * @route   GET /api/usage/stats/trends
 * @access  Public
 */
const getUsageTrends = async (req, res) => {
  try {
    // Daily usage for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyUsage = await Usage.aggregate([
      { $match: { date: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          totalHours: { $sum: '$hoursUsed' },
          totalFuel: { $sum: '$fuelConsumed' },
          avgEfficiency: { $avg: '$fuelEfficiency' },
          logCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Usage by tractor
    const usageByTractor = await Usage.aggregate([
      {
        $group: {
          _id: '$tractorId',
          totalHours: { $sum: '$hoursUsed' },
          totalFuel: { $sum: '$fuelConsumed' },
          logCount: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'tractors',
          localField: '_id',
          foreignField: '_id',
          as: 'tractor'
        }
      },
      { $unwind: '$tractor' },
      {
        $project: {
          tractorName: '$tractor.name',
          totalHours: 1,
          totalFuel: 1,
          logCount: 1
        }
      },
      { $sort: { totalHours: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        dailyUsage,
        usageByTractor
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching usage trends',
      error: error.message
    });
  }
};

module.exports = {
  addUsageLog,
  getUsageByTractor,
  getAllUsageLogs,
  deleteUsageLog,
  getUsageTrends
};
