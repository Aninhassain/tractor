import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiTruck, FiHeart, FiAlertTriangle, FiActivity, FiArrowRight } from 'react-icons/fi';
import { tractorApi, usageApi, healthApi } from '../services/api';
import KPICard from '../components/KPICard';
import HealthBadge from '../components/HealthBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertCard from '../components/AlertCard';
import {
  UsageChart,
  FuelTrendChart,
  PerformanceComparisonChart,
  HealthDistributionChart
} from '../components/Charts';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [usageTrends, setUsageTrends] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, alertsRes, trendsRes] = await Promise.all([
        tractorApi.getDashboardStats(),
        healthApi.getAlerts(),
        usageApi.getTrends()
      ]);

      setStats(statsRes.data.data);
      setAlerts(alertsRes.data.data);
      setUsageTrends(trendsRes.data.data);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">{error}</p>
        <button
          onClick={fetchDashboardData}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of your tractor fleet</p>
        </div>
        <Link
          to="/tractors/add"
          className="px-4 py-2 gradient-red text-white rounded-lg hover:opacity-90 transition-opacity flex items-center"
        >
          <FiTruck className="mr-2" />
          Add Tractor
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Total Tractors"
          value={stats?.totalTractors || 0}
          subtitle="In your fleet"
          icon={FiTruck}
          color="blue"
        />
        <KPICard
          title="Avg Health Score"
          value={stats?.avgHealthScore || 0}
          subtitle="Fleet average"
          icon={FiHeart}
          color={stats?.avgHealthScore > 70 ? 'green' : stats?.avgHealthScore >= 40 ? 'yellow' : 'red'}
        />
        <KPICard
          title="Active Alerts"
          value={stats?.activeAlerts || 0}
          subtitle={`${stats?.criticalCount || 0} critical`}
          icon={FiAlertTriangle}
          color="red"
        />
        <KPICard
          title="Healthy Units"
          value={stats?.healthyCount || 0}
          subtitle="Operating normally"
          icon={FiActivity}
          color="green"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Usage Over Time */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Usage Over Time</h3>
          {usageTrends?.dailyUsage?.length > 0 ? (
            <UsageChart data={usageTrends.dailyUsage} />
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-400">
              No usage data available
            </div>
          )}
        </div>

        {/* Fuel Consumption Trends */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Fuel Consumption Trend</h3>
          {usageTrends?.dailyUsage?.length > 0 ? (
            <FuelTrendChart data={usageTrends.dailyUsage} />
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-400">
              No fuel data available
            </div>
          )}
        </div>
      </div>

      {/* Second Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Comparison */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Tractor Performance Comparison</h3>
          {usageTrends?.usageByTractor?.length > 0 ? (
            <PerformanceComparisonChart data={usageTrends.usageByTractor} />
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-400">
              No performance data available
            </div>
          )}
        </div>

        {/* Health Distribution */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Fleet Health Status</h3>
          <HealthDistributionChart
            healthy={stats?.healthyCount || 0}
            warning={stats?.warningCount || 0}
            critical={stats?.criticalCount || 0}
          />
          <div className="mt-4 space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Healthy</span>
              <span className="font-medium text-green-600">{stats?.healthyCount || 0}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Warning</span>
              <span className="font-medium text-yellow-600">{stats?.warningCount || 0}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Critical</span>
              <span className="font-medium text-red-600">{stats?.criticalCount || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts Section */}
      {alerts.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Maintenance Alerts</h3>
            <Link
              to="/alerts"
              className="text-red-600 hover:text-red-700 text-sm font-medium flex items-center"
            >
              View All
              <FiArrowRight className="ml-1" />
            </Link>
          </div>
          <div className="space-y-4">
            {alerts.slice(0, 3).map((alert) => (
              <AlertCard key={alert.tractorId} alert={alert} />
            ))}
          </div>
        </div>
      )}

      {/* Fleet Overview Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Fleet Overview</h3>
            <Link
              to="/tractors"
              className="text-red-600 hover:text-red-700 text-sm font-medium flex items-center"
            >
              View All Tractors
              <FiArrowRight className="ml-1" />
            </Link>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tractor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Model
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Usage Hours
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Health
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {stats?.tractorHealthData?.slice(0, 5).map((tractor) => (
                <tr key={tractor.tractorId} className="table-row-hover">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link
                      to={`/tractors/${tractor.tractorId}`}
                      className="font-medium text-gray-900 hover:text-red-600"
                    >
                      {tractor.name}
                    </Link>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {tractor.name?.split(' ')[1] || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {usageTrends?.usageByTractor?.find(u => u._id?.toString() === tractor.tractorId?.toString())?.totalHours?.toFixed(1) || '0'} hrs
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <HealthBadge status={tractor.status} score={tractor.healthScore} size="sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
