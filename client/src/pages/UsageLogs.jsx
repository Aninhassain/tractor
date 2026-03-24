import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiFilter, FiClock, FiDroplet, FiTrash2 } from 'react-icons/fi';
import { usageApi, tractorApi } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

const UsageLogs = () => {
  const [logs, setLogs] = useState([]);
  const [tractors, setTractors] = useState([]);
  const [totals, setTotals] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterTractor, setFilterTractor] = useState('');
  const [deleteModal, setDeleteModal] = useState({ open: false, logId: null });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [logsRes, tractorsRes] = await Promise.all([
        usageApi.getAll(),
        tractorApi.getAll()
      ]);

      setLogs(logsRes.data.data);
      setTotals(logsRes.data.totals);
      setTractors(tractorsRes.data.data);
    } catch (error) {
      toast.error('Failed to load usage logs');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await usageApi.delete(id);
      toast.success('Usage log deleted successfully');
      setLogs(logs.filter(l => l._id !== id));
      setDeleteModal({ open: false, logId: null });
    } catch (error) {
      toast.error('Failed to delete usage log');
      console.error(error);
    }
  };

  const filteredLogs = filterTractor
    ? logs.filter(log => log.tractorId?._id === filterTractor)
    : logs;

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return <LoadingSpinner message="Loading usage logs..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Usage Logs</h1>
          <p className="text-gray-500 mt-1">Track daily tractor usage</p>
        </div>
        <Link
          to="/usage/add"
          className="inline-flex items-center justify-center px-4 py-2 gradient-red text-white rounded-lg hover:opacity-90 transition-opacity"
        >
          <FiPlus className="mr-2" />
          Add Usage Log
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center text-gray-500 mb-2">
            <FiClock className="mr-2" />
            <span className="text-sm">Total Hours</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {totals?.totalHours?.toFixed(1) || 0}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center text-gray-500 mb-2">
            <FiDroplet className="mr-2" />
            <span className="text-sm">Total Fuel</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {totals?.totalFuel?.toFixed(1) || 0} L
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center text-gray-500 mb-2">
            <FiClock className="mr-2" />
            <span className="text-sm">Avg Hours/Day</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {totals?.avgHours?.toFixed(1) || 0}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center text-gray-500 mb-2">
            <FiDroplet className="mr-2" />
            <span className="text-sm">Avg Fuel/Day</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {totals?.avgFuel?.toFixed(1) || 0} L
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-xs">
          <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <select
            value={filterTractor}
            onChange={(e) => setFilterTractor(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
          >
            <option value="">All Tractors</option>
            {tractors.map(tractor => (
              <option key={tractor._id} value={tractor._id}>
                {tractor.name}
              </option>
            ))}
          </select>
        </div>
        <span className="text-sm text-gray-500">
          Showing {filteredLogs.length} logs
        </span>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {filteredLogs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tractor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Hours Used
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fuel (L)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Efficiency
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Operator
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Notes
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredLogs.map((log) => (
                  <tr key={log._id} className="table-row-hover">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(log.date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link
                        to={`/tractors/${log.tractorId?._id}`}
                        className="text-sm font-medium text-gray-900 hover:text-red-600"
                      >
                        {log.tractorId?.name || 'Unknown'}
                      </Link>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {log.hoursUsed} hrs
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {log.fuelConsumed} L
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {log.fuelEfficiency} h/L
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {log.operator || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-xs truncate">
                      {log.notes || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <button
                        onClick={() => setDeleteModal({ open: true, logId: log._id })}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <FiClock className="mx-auto text-5xl text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No usage logs found</h3>
            <p className="text-gray-500 mb-6">
              {filterTractor ? 'No logs for this tractor' : 'Start tracking tractor usage'}
            </p>
            <Link
              to="/usage/add"
              className="inline-flex items-center px-4 py-2 gradient-red text-white rounded-lg hover:opacity-90"
            >
              <FiPlus className="mr-2" />
              Add Usage Log
            </Link>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, logId: null })}
        title="Delete Usage Log"
      >
        <div className="text-center">
          <p className="text-gray-600 mb-6">
            Are you sure you want to delete this usage log?
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => setDeleteModal({ open: false, logId: null })}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => handleDelete(deleteModal.logId)}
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

export default UsageLogs;
