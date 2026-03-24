import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiEdit2,
  FiClock,
  FiDroplet,
  FiActivity,
  FiCalendar,
  FiTool,
  FiAlertCircle
} from 'react-icons/fi';
import { tractorApi, usageApi } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import HealthBadge from '../components/HealthBadge';
import { HealthGauge, UsageChart } from '../components/Charts';
import toast from 'react-hot-toast';

const TractorDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [tractor, setTractor] = useState(null);
  const [usageLogs, setUsageLogs] = useState([]);
  const [usageStats, setUsageStats] = useState(null);

  useEffect(() => {
    fetchTractorData();
  }, [id]);

  const fetchTractorData = async () => {
    try {
      setLoading(true);
      const [tractorRes, usageRes] = await Promise.all([
        tractorApi.getById(id),
        usageApi.getByTractor(id)
      ]);

      setTractor(tractorRes.data.data);
      setUsageLogs(usageRes.data.data);
      setUsageStats(usageRes.data.stats);
    } catch (error) {
      toast.error('Failed to load tractor data');
      navigate('/tractors');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return <LoadingSpinner message="Loading tractor details..." />;
  }

  if (!tractor) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Tractor not found</p>
        <Link to="/tractors" className="text-red-600 hover:underline mt-2 inline-block">
          Back to Tractors
        </Link>
      </div>
    );
  }

  // Prepare usage chart data
  const chartData = usageLogs.slice(0, 30).reverse().map(log => ({
    _id: new Date(log.date).toISOString().split('T')[0],
    totalHours: log.hoursUsed,
    totalFuel: log.fuelConsumed
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-2"
          >
            <FiArrowLeft className="mr-2" />
            Back
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{tractor.name}</h1>
            <HealthBadge
              status={tractor.healthStatus}
              score={tractor.healthScore}
            />
          </div>
          <p className="text-gray-500 mt-1">Model: {tractor.model}</p>
        </div>
        <Link
          to={`/tractors/edit/${id}`}
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
        >
          <FiEdit2 className="mr-2" />
          Edit Tractor
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center text-gray-500 mb-2">
            <FiClock className="mr-2" />
            <span className="text-sm">Total Hours</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {tractor.totalUsageHours?.toFixed(1) || 0}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center text-gray-500 mb-2">
            <FiDroplet className="mr-2" />
            <span className="text-sm">Total Fuel</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {tractor.totalFuelConsumed?.toFixed(1) || 0} L
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center text-gray-500 mb-2">
            <FiActivity className="mr-2" />
            <span className="text-sm">Efficiency</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {usageStats?.totalFuel > 0
              ? (usageStats.totalHours / usageStats.totalFuel).toFixed(2)
              : '0'} h/L
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center text-gray-500 mb-2">
            <FiCalendar className="mr-2" />
            <span className="text-sm">Usage Logs</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {usageStats?.logCount || 0}
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Info & Health */}
        <div className="space-y-6">
          {/* Tractor Info */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Tractor Information</h3>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <span className={`font-medium ${
                  tractor.status === 'Active' ? 'text-green-600' :
                  tractor.status === 'Maintenance' ? 'text-yellow-600' : 'text-gray-600'
                }`}>
                  {tractor.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Purchase Date</span>
                <span className="font-medium">{formatDate(tractor.purchaseDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Last Service</span>
                <span className="font-medium">
                  {tractor.lastServiceDate ? formatDate(tractor.lastServiceDate) : 'Not recorded'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Days Since Service</span>
                <span className={`font-medium ${
                  tractor.daysSinceLastService > 30 ? 'text-red-600' : 'text-gray-900'
                }`}>
                  {tractor.daysSinceLastService || 0} days
                </span>
              </div>
            </div>
          </div>

          {/* Health Score */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Score</h3>
            <HealthGauge score={tractor.healthScore} />
          </div>

          {/* Recommendations */}
          {tractor.recommendations && tractor.recommendations.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                <FiTool className="inline mr-2" />
                Recommendations
              </h3>
              <div className="space-y-3">
                {tractor.recommendations.map((rec, index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-start">
                      <FiAlertCircle className={`mt-0.5 mr-2 flex-shrink-0 ${
                        rec.priority === 'Critical' ? 'text-red-500' :
                        rec.priority === 'High' ? 'text-orange-500' :
                        rec.priority === 'Medium' ? 'text-yellow-500' : 'text-gray-400'
                      }`} />
                      <div>
                        <p className="font-medium text-gray-900">{rec.action}</p>
                        <p className="text-sm text-gray-500 mt-1">{rec.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Charts & Usage History */}
        <div className="lg:col-span-2 space-y-6">
          {/* Usage Chart */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Usage History</h3>
            {chartData.length > 0 ? (
              <UsageChart data={chartData} />
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-400">
                No usage data available
              </div>
            )}
          </div>

          {/* Recent Usage Logs */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Recent Usage Logs</h3>
                <Link
                  to={`/usage/add?tractorId=${id}`}
                  className="text-red-600 hover:text-red-700 text-sm font-medium"
                >
                  + Add Usage Log
                </Link>
              </div>
            </div>

            {usageLogs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Hours
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Fuel (L)
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Efficiency
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Operator
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {usageLogs.slice(0, 10).map((log) => (
                      <tr key={log._id} className="table-row-hover">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(log.date)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {log.hoursUsed}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {log.fuelConsumed}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {log.fuelEfficiency} h/L
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {log.operator || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-12 text-center text-gray-400">
                No usage logs recorded yet
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TractorDetail;
