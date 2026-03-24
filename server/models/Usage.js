const mongoose = require('mongoose');

const usageSchema = new mongoose.Schema({
  tractorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tractor',
    required: [true, 'Tractor ID is required']
  },
  hoursUsed: {
    type: Number,
    required: [true, 'Hours used is required'],
    min: [0, 'Hours cannot be negative'],
    max: [24, 'Hours cannot exceed 24 per day']
  },
  fuelConsumed: {
    type: Number,
    required: [true, 'Fuel consumed is required'],
    min: [0, 'Fuel cannot be negative']
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    default: Date.now
  },
  operator: {
    type: String,
    trim: true,
    default: 'Unknown'
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  fuelEfficiency: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Pre-save hook to calculate fuel efficiency
usageSchema.pre('save', function(next) {
  if (this.fuelConsumed > 0) {
    this.fuelEfficiency = (this.hoursUsed / this.fuelConsumed).toFixed(2);
  }
  next();
});

// Static method to get usage stats for a tractor
usageSchema.statics.getTractorStats = async function(tractorId) {
  const stats = await this.aggregate([
    { $match: { tractorId: new mongoose.Types.ObjectId(tractorId) } },
    {
      $group: {
        _id: '$tractorId',
        totalHours: { $sum: '$hoursUsed' },
        totalFuel: { $sum: '$fuelConsumed' },
        avgHoursPerDay: { $avg: '$hoursUsed' },
        avgFuelPerDay: { $avg: '$fuelConsumed' },
        logCount: { $sum: 1 }
      }
    }
  ]);

  return stats[0] || {
    totalHours: 0,
    totalFuel: 0,
    avgHoursPerDay: 0,
    avgFuelPerDay: 0,
    logCount: 0
  };
};

module.exports = mongoose.model('Usage', usageSchema);
