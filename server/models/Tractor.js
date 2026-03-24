const mongoose = require('mongoose');

const tractorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Tractor name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  model: {
    type: String,
    required: [true, 'Model is required'],
    trim: true,
    maxlength: [50, 'Model cannot exceed 50 characters']
  },
  purchaseDate: {
    type: Date,
    required: [true, 'Purchase date is required']
  },
  lastServiceDate: {
    type: Date,
    default: null
  },
  totalUsageHours: {
    type: Number,
    default: 0,
    min: 0
  },
  totalFuelConsumed: {
    type: Number,
    default: 0,
    min: 0
  },
  status: {
    type: String,
    enum: ['Active', 'Maintenance', 'Inactive'],
    default: 'Active'
  },
  healthScore: {
    type: Number,
    default: 100,
    min: 0,
    max: 100
  },
  healthStatus: {
    type: String,
    enum: ['Healthy', 'Warning', 'Critical'],
    default: 'Healthy'
  }
}, {
  timestamps: true
});

// Virtual for calculating days since last service
tractorSchema.virtual('daysSinceLastService').get(function() {
  if (!this.lastServiceDate) {
    return Math.floor((Date.now() - this.purchaseDate) / (1000 * 60 * 60 * 24));
  }
  return Math.floor((Date.now() - this.lastServiceDate) / (1000 * 60 * 60 * 24));
});

// Virtual for fuel efficiency
tractorSchema.virtual('fuelEfficiency').get(function() {
  if (this.totalFuelConsumed === 0) return 0;
  return (this.totalUsageHours / this.totalFuelConsumed).toFixed(2);
});

// Include virtuals in JSON output
tractorSchema.set('toJSON', { virtuals: true });
tractorSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Tractor', tractorSchema);
