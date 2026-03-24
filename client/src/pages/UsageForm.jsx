import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FiSave, FiArrowLeft } from 'react-icons/fi';
import { usageApi, tractorApi } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const UsageForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedTractorId = searchParams.get('tractorId');

  const [tractors, setTractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    tractorId: preselectedTractorId || '',
    hoursUsed: '',
    fuelConsumed: '',
    date: new Date().toISOString().split('T')[0],
    operator: '',
    notes: ''
  });
  const [errors, setErrors] = useState({});

  // Common operators
  const operatorSuggestions = [
    'Rajesh Kumar',
    'Amit Singh',
    'Vikram Sharma',
    'Suresh Patel',
    'Other'
  ];

  useEffect(() => {
    fetchTractors();
  }, []);

  const fetchTractors = async () => {
    try {
      const response = await tractorApi.getAll();
      setTractors(response.data.data);
    } catch (error) {
      toast.error('Failed to load tractors');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.tractorId) {
      newErrors.tractorId = 'Please select a tractor';
    }

    if (!formData.hoursUsed) {
      newErrors.hoursUsed = 'Hours used is required';
    } else if (parseFloat(formData.hoursUsed) < 0 || parseFloat(formData.hoursUsed) > 24) {
      newErrors.hoursUsed = 'Hours must be between 0 and 24';
    }

    if (!formData.fuelConsumed) {
      newErrors.fuelConsumed = 'Fuel consumed is required';
    } else if (parseFloat(formData.fuelConsumed) < 0) {
      newErrors.fuelConsumed = 'Fuel cannot be negative';
    }

    if (!formData.date) {
      newErrors.date = 'Date is required';
    } else {
      const selectedDate = new Date(formData.date);
      if (selectedDate > new Date()) {
        newErrors.date = 'Date cannot be in the future';
      }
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
      setSubmitting(true);

      await usageApi.create({
        ...formData,
        hoursUsed: parseFloat(formData.hoursUsed),
        fuelConsumed: parseFloat(formData.fuelConsumed)
      });

      toast.success('Usage log added successfully');
      navigate('/usage');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add usage log');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading..." />;
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <FiArrowLeft className="mr-2" />
          Back
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Add Usage Log</h1>
        <p className="text-gray-500 mt-1">Record daily tractor usage</p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Tractor Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Tractor *
            </label>
            <select
              name="tractorId"
              value={formData.tractorId}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                errors.tractorId ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">Select a tractor</option>
              {tractors.map(tractor => (
                <option key={tractor._id} value={tractor._id}>
                  {tractor.name} - {tractor.model}
                </option>
              ))}
            </select>
            {errors.tractorId && (
              <p className="mt-1 text-sm text-red-500">{errors.tractorId}</p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date *
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                errors.date ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.date && (
              <p className="mt-1 text-sm text-red-500">{errors.date}</p>
            )}
          </div>

          {/* Hours & Fuel Row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Hours Used */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hours Used *
              </label>
              <input
                type="number"
                name="hoursUsed"
                value={formData.hoursUsed}
                onChange={handleChange}
                placeholder="0.0"
                step="0.1"
                min="0"
                max="24"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                  errors.hoursUsed ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.hoursUsed && (
                <p className="mt-1 text-sm text-red-500">{errors.hoursUsed}</p>
              )}
            </div>

            {/* Fuel Consumed */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fuel Consumed (L) *
              </label>
              <input
                type="number"
                name="fuelConsumed"
                value={formData.fuelConsumed}
                onChange={handleChange}
                placeholder="0.0"
                step="0.1"
                min="0"
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                  errors.fuelConsumed ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.fuelConsumed && (
                <p className="mt-1 text-sm text-red-500">{errors.fuelConsumed}</p>
              )}
            </div>
          </div>

          {/* Calculated Efficiency */}
          {formData.hoursUsed && formData.fuelConsumed && parseFloat(formData.fuelConsumed) > 0 && (
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-800">
                <span className="font-medium">Calculated Efficiency: </span>
                {(parseFloat(formData.hoursUsed) / parseFloat(formData.fuelConsumed)).toFixed(2)} hours/liter
              </p>
            </div>
          )}

          {/* Operator */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Operator
            </label>
            <select
              name="operator"
              value={formData.operator}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            >
              <option value="">Select operator (optional)</option>
              {operatorSuggestions.map(op => (
                <option key={op} value={op}>{op}</option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              placeholder="Add any additional notes..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
            />
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2 px-4 gradient-red text-white rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                <>
                  <FiSave className="mr-2" />
                  Add Usage Log
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UsageForm;
