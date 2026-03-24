import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiSearch, FiFilter } from 'react-icons/fi';
import { tractorApi } from '../services/api';
import TractorCard from '../components/TractorCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

const TractorList = () => {
  const [tractors, setTractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [deleteModal, setDeleteModal] = useState({ open: false, tractorId: null });

  useEffect(() => {
    fetchTractors();
  }, []);

  const fetchTractors = async () => {
    try {
      setLoading(true);
      const response = await tractorApi.getAll();
      setTractors(response.data.data);
    } catch (error) {
      toast.error('Failed to load tractors');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await tractorApi.delete(id);
      toast.success('Tractor deleted successfully');
      setTractors(tractors.filter(t => t._id !== id));
      setDeleteModal({ open: false, tractorId: null });
    } catch (error) {
      toast.error('Failed to delete tractor');
      console.error(error);
    }
  };

  const filteredTractors = tractors.filter(tractor => {
    const matchesSearch = tractor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          tractor.model.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' ||
                          (filterStatus === 'healthy' && tractor.healthStatus === 'Healthy') ||
                          (filterStatus === 'warning' && tractor.healthStatus === 'Warning') ||
                          (filterStatus === 'critical' && tractor.healthStatus === 'Critical');
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return <LoadingSpinner message="Loading tractors..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tractors</h1>
          <p className="text-gray-500 mt-1">Manage your tractor fleet</p>
        </div>
        <Link
          to="/tractors/add"
          className="inline-flex items-center justify-center px-4 py-2 gradient-red text-white rounded-lg hover:opacity-90 transition-opacity"
        >
          <FiPlus className="mr-2" />
          Add Tractor
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search tractors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
          />
        </div>

        {/* Filter */}
        <div className="relative">
          <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 appearance-none bg-white"
          >
            <option value="all">All Status</option>
            <option value="healthy">Healthy</option>
            <option value="warning">Warning</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </div>

      {/* Results Info */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>Showing {filteredTractors.length} of {tractors.length} tractors</span>
      </div>

      {/* Tractor Grid */}
      {filteredTractors.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTractors.map((tractor) => (
            <TractorCard
              key={tractor._id}
              tractor={tractor}
              onDelete={(id) => setDeleteModal({ open: true, tractorId: id })}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <div className="text-gray-400 mb-4">
            <FiSearch className="mx-auto text-5xl" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No tractors found</h3>
          <p className="text-gray-500 mb-6">
            {searchTerm || filterStatus !== 'all'
              ? 'Try adjusting your search or filter'
              : 'Add your first tractor to get started'}
          </p>
          <Link
            to="/tractors/add"
            className="inline-flex items-center px-4 py-2 gradient-red text-white rounded-lg hover:opacity-90"
          >
            <FiPlus className="mr-2" />
            Add Tractor
          </Link>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, tractorId: null })}
        title="Delete Tractor"
      >
        <div className="text-center">
          <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <FiFilter className="text-red-600 text-xl" />
          </div>
          <p className="text-gray-600 mb-6">
            Are you sure you want to delete this tractor? This action cannot be undone and will also delete all associated usage logs.
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => setDeleteModal({ open: false, tractorId: null })}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => handleDelete(deleteModal.tractorId)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TractorList;
