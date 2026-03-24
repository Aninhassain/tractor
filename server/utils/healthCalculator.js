/**
 * Rule-based Health Calculation Engine
 * Calculates tractor health score based on usage patterns and maintenance history
 */

const HEALTH_RULES = {
  // Usage hours threshold - high usage decreases health
  USAGE_HOURS_THRESHOLD: 100,
  USAGE_HOURS_PENALTY: 30,

  // Fuel efficiency threshold - low efficiency decreases health
  FUEL_EFFICIENCY_THRESHOLD: 10, // fuel consumed per session
  FUEL_EFFICIENCY_PENALTY: 20,

  // Service days threshold - delayed service decreases health
  SERVICE_DAYS_THRESHOLD: 30,
  SERVICE_DAYS_PENALTY: 30,

  // Additional rules
  CRITICAL_USAGE_THRESHOLD: 200,
  CRITICAL_USAGE_PENALTY: 20,

  // Base score
  BASE_SCORE: 100
};

const HEALTH_STATUS = {
  HEALTHY: 'Healthy',
  WARNING: 'Warning',
  CRITICAL: 'Critical'
};

/**
 * Calculate health score based on input parameters
 * @param {Object} params - Health calculation parameters
 * @param {number} params.usageHours - Total usage hours
 * @param {number} params.fuel - Fuel consumed per session
 * @param {number} params.lastServiceDays - Days since last service
 * @returns {Object} - Health score and status
 */
function calculateHealth({ usageHours, fuel, lastServiceDays }) {
  let healthScore = HEALTH_RULES.BASE_SCORE;
  const deductions = [];

  // Rule 1: Check usage hours
  if (usageHours > HEALTH_RULES.USAGE_HOURS_THRESHOLD) {
    healthScore -= HEALTH_RULES.USAGE_HOURS_PENALTY;
    deductions.push({
      rule: 'High Usage Hours',
      penalty: HEALTH_RULES.USAGE_HOURS_PENALTY,
      reason: `Usage hours (${usageHours}) exceeds threshold (${HEALTH_RULES.USAGE_HOURS_THRESHOLD})`
    });
  }

  // Rule 2: Check fuel efficiency (low fuel consumption per session indicates low usage/efficiency issues)
  if (fuel < HEALTH_RULES.FUEL_EFFICIENCY_THRESHOLD) {
    healthScore -= HEALTH_RULES.FUEL_EFFICIENCY_PENALTY;
    deductions.push({
      rule: 'Low Fuel Efficiency',
      penalty: HEALTH_RULES.FUEL_EFFICIENCY_PENALTY,
      reason: `Fuel consumption (${fuel}L) is below threshold (${HEALTH_RULES.FUEL_EFFICIENCY_THRESHOLD}L)`
    });
  }

  // Rule 3: Check last service days
  if (lastServiceDays > HEALTH_RULES.SERVICE_DAYS_THRESHOLD) {
    healthScore -= HEALTH_RULES.SERVICE_DAYS_PENALTY;
    deductions.push({
      rule: 'Overdue Service',
      penalty: HEALTH_RULES.SERVICE_DAYS_PENALTY,
      reason: `Days since last service (${lastServiceDays}) exceeds threshold (${HEALTH_RULES.SERVICE_DAYS_THRESHOLD})`
    });
  }

  // Rule 4: Critical usage penalty (additional penalty for extreme usage)
  if (usageHours > HEALTH_RULES.CRITICAL_USAGE_THRESHOLD) {
    healthScore -= HEALTH_RULES.CRITICAL_USAGE_PENALTY;
    deductions.push({
      rule: 'Critical Usage Level',
      penalty: HEALTH_RULES.CRITICAL_USAGE_PENALTY,
      reason: `Usage hours (${usageHours}) is critically high (>${HEALTH_RULES.CRITICAL_USAGE_THRESHOLD})`
    });
  }

  // Ensure score stays within bounds
  healthScore = Math.max(0, Math.min(100, healthScore));

  // Determine status based on score
  let status;
  if (healthScore > 70) {
    status = HEALTH_STATUS.HEALTHY;
  } else if (healthScore >= 40) {
    status = HEALTH_STATUS.WARNING;
  } else {
    status = HEALTH_STATUS.CRITICAL;
  }

  return {
    healthScore,
    status,
    deductions,
    recommendations: generateRecommendations(deductions, { usageHours, fuel, lastServiceDays })
  };
}

/**
 * Generate maintenance recommendations based on deductions
 * @param {Array} deductions - Array of deductions applied
 * @param {Object} params - Original input parameters
 * @returns {Array} - Array of recommendations
 */
function generateRecommendations(deductions, params) {
  const recommendations = [];

  deductions.forEach(deduction => {
    switch (deduction.rule) {
      case 'High Usage Hours':
        recommendations.push({
          priority: 'High',
          action: 'Schedule maintenance check',
          description: 'High usage detected. Consider scheduling a comprehensive maintenance check.'
        });
        break;
      case 'Low Fuel Efficiency':
        recommendations.push({
          priority: 'Medium',
          action: 'Check fuel system',
          description: 'Low fuel efficiency detected. Inspect fuel filters, injectors, and air intake.'
        });
        break;
      case 'Overdue Service':
        recommendations.push({
          priority: 'Critical',
          action: 'Service immediately',
          description: `Tractor is ${params.lastServiceDays} days overdue for service. Schedule service immediately.`
        });
        break;
      case 'Critical Usage Level':
        recommendations.push({
          priority: 'Critical',
          action: 'Major overhaul recommended',
          description: 'Critical usage levels reached. Consider a major engine and transmission overhaul.'
        });
        break;
    }
  });

  // Add general recommendation if healthy
  if (deductions.length === 0) {
    recommendations.push({
      priority: 'Low',
      action: 'Continue regular maintenance',
      description: 'Tractor is in good health. Continue following regular maintenance schedule.'
    });
  }

  return recommendations;
}

/**
 * Calculate health for a tractor document
 * @param {Object} tractor - Tractor mongoose document
 * @param {Array} usageLogs - Recent usage logs
 * @returns {Object} - Health score and status
 */
function calculateTractorHealth(tractor, usageLogs = []) {
  // Calculate total usage hours from logs
  const totalHours = usageLogs.reduce((sum, log) => sum + log.hoursUsed, 0) || tractor.totalUsageHours;

  // Get average fuel per session
  const avgFuel = usageLogs.length > 0
    ? usageLogs.reduce((sum, log) => sum + log.fuelConsumed, 0) / usageLogs.length
    : 15; // Default to healthy value if no logs

  // Calculate days since last service
  const lastServiceDate = tractor.lastServiceDate || tractor.purchaseDate;
  const daysSinceService = Math.floor((Date.now() - new Date(lastServiceDate)) / (1000 * 60 * 60 * 24));

  return calculateHealth({
    usageHours: totalHours,
    fuel: avgFuel,
    lastServiceDays: daysSinceService
  });
}

module.exports = {
  calculateHealth,
  calculateTractorHealth,
  HEALTH_RULES,
  HEALTH_STATUS
};
