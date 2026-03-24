import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiSave, FiArrowLeft } from 'react-icons/fi';
import { tractorApi } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const TractorForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    model: '',
    purchaseDate: '',
    lastServiceDate: '',
    status: 'Active'
  });
  const [errors, setErrors] = useState({});

  // Model options (Swaraj models)
  const modelOptions = [
    '724 XM',
    '735 XT',
    '744 FE',
    '744 XT',
    '855 FE',
    '963 FE',
    '969 FE',
    '834 XM',
    '841 XM',
    '843 XM'
  ];

  useEffect(() => {
    if (isEditMode) {
      fetchTractor();
    }
  }, [id, isEditMode]);

  const fetchTractor = async () => {
    try {
      const response = await tractorApi.getById(id);
      const tractor = response.data.data;
      setFormData({
        name: tractor.name || '',
        model: tractor.model || '',
        purchaseDate: tractor.purchaseDate ? tractor.purchaseDate.split('T')[0] : '',
        lastServiceDate: tractor.lastServiceDate ? tractor.lastServiceDate.split('T')[0] : '',
        status: tractor.status || 'Active'
      });
    } catch (error) {
      toast.error('Failed to load tractor data');
      navigate('/tractors');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear error when field is modified
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Tractor name is required';
    }

    if (!formData.model.trim()) {
      newErrors.model = 'Model is required';
    }

    if (!formData.purchaseDate) {
      newErrors.purchaseDate = 'Purchase date is required';
    } else {
      const purchaseDate = new Date(formData.purchaseDate);
      if (purchaseDate > new Date()) {
        newErrors.purchaseDate = 'Purchase date cannot be in the future';
      }
    }

    if (formData.lastServiceDate && formData.purchaseDate) {
      const serviceDate = new Date(formData.lastServiceDate);
      const purchaseDate = new Date(formData.purchaseDate);
      if (serviceDate < purchaseDate) {
        newErrors.lastServiceDate = 'Service date cannot be before purchase date';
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

      if (isEditMode) {
        await tractorApi.update(id, formData);
        toast.success('Tractor updated successfully');
      } else {
        await tractorApi.create(formData);
        toast.success('Tractor added successfully');
      }

      navigate('/tractors');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading tractor data..." />;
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
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditMode ? 'Edit Tractor' : 'Add New Tractor'}
        </h1>
        <p className="text-gray-500 mt-1">
          {isEditMode ? 'Update tractor information' : 'Add a new tractor to your fleet'}
        </p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Tractor Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tractor Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Swaraj 744 FE"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-500">{errors.name}</p>
            )}
          </div>

          {/* Model */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Model *
            </label>
            <select
              name="model"
              value={formData.model}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                errors.model ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">Select model</option>
              {modelOptions.map(model => (
                <option key={model} value={model}>{model}</option>
              ))}
            </select>
            {errors.model && (
              <p className="mt-1 text-sm text-red-500">{errors.model}</p>
            )}
          </div>

          {/* Purchase Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Purchase Date *
            </label>
            <input
              type="date"
              name="purchaseDate"
              value={formData.purchaseDate}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                errors.purchaseDate ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.purchaseDate && (
              <p className="mt-1 text-sm text-red-500">{errors.purchaseDate}</p>
            )}
          </div>

          {/* Last Service Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Last Service Date
            </label>
            <input
              type="date"
              name="lastServiceDate"
              value={formData.lastServiceDate}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                errors.lastServiceDate ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.lastServiceDate && (
              <p className="mt-1 text-sm text-red-500">{errors.lastServiceDate}</p>
            )}
          </div>

          {/* Status (Edit mode only) */}
          {isEditMode && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              >
                <option value="Active">Active</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          )}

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
                  {isEditMode ? 'Update Tractor' : 'Add Tractor'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TractorForm;
