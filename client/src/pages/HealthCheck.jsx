import React, { useState } from 'react';
import { FiActivity, FiCheckCircle, FiAlertTriangle, FiAlertCircle } from 'react-icons/fi';
import { healthApi } from '../services/api';
import { HealthGauge } from '../components/Charts';
import HealthBadge from '../components/HealthBadge';
import toast from 'react-hot-toast';

const HealthCheck = () => {
  const [formData, setFormData] = useState({
    usageHours: '',
    fuel: '',
    lastServiceDays: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (formData.usageHours === '' || isNaN(formData.usageHours)) {
      newErrors.usageHours = 'Please enter valid usage hours';
    } else if (parseFloat(formData.usageHours) < 0) {
      newErrors.usageHours = 'Usage hours cannot be negative';
    }

    if (formData.fuel === '' || isNaN(formData.fuel)) {
      newErrors.fuel = 'Please enter valid fuel amount';
    } else if (parseFloat(formData.fuel) < 0) {
      newErrors.fuel = 'Fuel cannot be negative';
    }

    if (formData.lastServiceDays === '' || isNaN(formData.lastServiceDays)) {
      newErrors.lastServiceDays = 'Please enter valid days';
    } else if (parseInt(formData.lastServiceDays) < 0) {
      newErrors.lastServiceDays = 'Days cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      toast.error('Please fix the form errors');
      return;
    }

    try {
      setLoading(true);
      const response = await healthApi.calculate({
        usageHours: parseFloat(formData.usageHours),
        fuel: parseFloat(formData.fuel),
        lastServiceDays: parseInt(formData.lastServiceDays)
      });

      setResult(response.data);
    } catch (error) {
      toast.error('Failed to calculate health score');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({ usageHours: '', fuel: '', lastServiceDays: '' });
    setResult(null);
    setErrors({});
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Health Check Calculator</h1>
        <p className="text-gray-500 mt-1">
          Calculate tractor health score based on usage parameters
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Enter Parameters</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Usage Hours */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Usage Hours (Total)
              </label>
              <input
                type="number"
                name="usageHours"
                value={formData.usageHours}
                onChange={handleChange}
                placeholder="e.g., 120"
                step="0.1"
                min="0"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                  errors.usageHours ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.usageHours && (
                <p className="mt-1 text-sm text-red-500">{errors.usageHours}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                Penalty if &gt; 100 hours: -30 points
              </p>
            </div>

            {/* Fuel */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fuel per Session (Liters)
              </label>
              <input
                type="number"
                name="fuel"
                value={formData.fuel}
                onChange={handleChange}
                placeholder="e.g., 15"
                step="0.1"
                min="0"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                  errors.fuel ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.fuel && (
                <p className="mt-1 text-sm text-red-500">{errors.fuel}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                Penalty if &lt; 10 liters: -20 points (low efficiency)
              </p>
            </div>

            {/* Last Service Days */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Days Since Last Service
              </label>
              <input
                type="number"
                name="lastServiceDays"
                value={formData.lastServiceDays}
                onChange={handleChange}
                placeholder="e.g., 40"
                min="0"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                  errors.lastServiceDays ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.lastServiceDays && (
                <p className="mt-1 text-sm text-red-500">{errors.lastServiceDays}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                Penalty if &gt; 30 days: -30 points
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2 px-4 gradient-red text-white rounded-lg hover:opacity-90 flex items-center justify-center disabled:opacity-50"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <FiActivity className="mr-2" />
                    Calculate
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Health Rules Info */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">Health Scoring Rules</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Base Score: 100 points</li>
              <li>• Usage &gt; 100 hrs: -30 points</li>
              <li>• Usage &gt; 200 hrs: Additional -20 points</li>
              <li>• Fuel &lt; 10L/session: -20 points</li>
              <li>• Service &gt; 30 days: -30 points</li>
            </ul>
          </div>
        </div>

        {/* Results */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Results</h2>

          {result ? (
            <div className="space-y-6">
              {/* Health Gauge */}
              <div className="text-center">
                <HealthGauge score={result.healthScore} />
                <div className="mt-4">
                  <HealthBadge
                    status={result.status}
                    score={result.healthScore}
                    size="lg"
                  />
                </div>
              </div>

              {/* Deductions */}
              {result.deductions && result.deductions.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Deductions Applied</h3>
                  <div className="space-y-2">
                    {result.deductions.map((ded, index) => (
                      <div
                        key={index}
                        className="flex items-start p-3 bg-red-50 rounded-lg"
                      >
                        <FiAlertCircle className="text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                        <div>
                          <p className="font-medium text-red-800">
                            -{ded.penalty} points: {ded.rule}
                          </p>
                          <p className="text-sm text-red-600">{ded.reason}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {result.recommendations && result.recommendations.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Recommendations</h3>
                  <div className="space-y-2">
                    {result.recommendations.map((rec, index) => (
                      <div
                        key={index}
                        className={`flex items-start p-3 rounded-lg ${
                          rec.priority === 'Critical' ? 'bg-red-50' :
                          rec.priority === 'High' ? 'bg-orange-50' :
                          rec.priority === 'Medium' ? 'bg-yellow-50' : 'bg-green-50'
                        }`}
                      >
                        {rec.priority === 'Low' ? (
                          <FiCheckCircle className="text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                        ) : (
                          <FiAlertTriangle className={`mt-0.5 mr-2 flex-shrink-0 ${
                            rec.priority === 'Critical' ? 'text-red-500' :
                            rec.priority === 'High' ? 'text-orange-500' : 'text-yellow-500'
                          }`} />
                        )}
                        <div>
                          <p className={`font-medium ${
                            rec.priority === 'Critical' ? 'text-red-800' :
                            rec.priority === 'High' ? 'text-orange-800' :
                            rec.priority === 'Medium' ? 'text-yellow-800' : 'text-green-800'
                          }`}>
                            {rec.action}
                          </p>
                          <p className="text-sm text-gray-600">{rec.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-center py-12">
              <div>
                <FiActivity className="mx-auto text-5xl text-gray-300 mb-4" />
                <p className="text-gray-500">
                  Enter parameters and click Calculate to see the health score
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HealthCheck;
