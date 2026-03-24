import React, { useState, useEffect } from 'react';
import { FiAlertTriangle, FiRefreshCw } from 'react-icons/fi';
import { healthApi } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertCard from '../components/AlertCard';
import toast from 'react-hot-toast';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const response = await healthApi.getAlerts();
      setAlerts(response.data.data);

      if (isRefresh) {
        toast.success('Alerts refreshed');
      }
    } catch (error) {
      toast.error('Failed to load alerts');
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const criticalAlerts = alerts.filter(a => a.status === 'Critical');
  const warningAlerts = alerts.filter(a => a.status === 'Warning');

  if (loading) {
    return <LoadingSpinner message="Loading maintenance alerts..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Maintenance Alerts</h1>
          <p className="text-gray-500 mt-1">
            {alerts.length > 0
              ? `${alerts.length} tractors need attention`
              : 'All tractors are healthy'
            }
          </p>
        </div>
        <button
          onClick={() => fetchAlerts(true)}
          disabled={refreshing}
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          <FiRefreshCw className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {alerts.length > 0 ? (
        <>
          {/* Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-center">
                <div className="p-2 bg-red-100 rounded-lg mr-3">
                  <FiAlertTriangle className="text-red-600 text-xl" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-800">{criticalAlerts.length}</p>
                  <p className="text-sm text-red-600">Critical Alerts</p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg mr-3">
                  <FiAlertTriangle className="text-yellow-600 text-xl" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-yellow-800">{warningAlerts.length}</p>
                  <p className="text-sm text-yellow-600">Warning Alerts</p>
                </div>
              </div>
            </div>
          </div>

          {/* Critical Alerts Section */}
          {criticalAlerts.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <span className="w-3 h-3 bg-red-500 rounded-full mr-2 status-pulse" />
                Critical - Immediate Action Required
              </h2>
              <div className="space-y-4">
                {criticalAlerts.map(alert => (
                  <AlertCard key={alert.tractorId} alert={alert} />
                ))}
              </div>
            </div>
          )}

          {/* Warning Alerts Section */}
          {warningAlerts.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <span className="w-3 h-3 bg-yellow-500 rounded-full mr-2" />
                Warnings - Attention Needed
              </h2>
              <div className="space-y-4">
                {warningAlerts.map(alert => (
                  <AlertCard key={alert.tractorId} alert={alert} />
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-green-50 rounded-xl p-12 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-green-800 mb-2">All Clear!</h3>
          <p className="text-green-600">
            All tractors in your fleet are in healthy condition. No maintenance alerts at this time.
          </p>
        </div>
      )}
    </div>
  );
};

export default Alerts;
