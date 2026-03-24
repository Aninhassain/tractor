import React from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiTrash2, FiActivity, FiClock, FiDroplet } from 'react-icons/fi';
import HealthBadge from './HealthBadge';

const TractorCard = ({ tractor, onDelete }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden card-hover">
      {/* Header with gradient */}
      <div className="gradient-red p-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-white font-bold text-lg">{tractor.name}</h3>
            <p className="text-red-200 text-sm">{tractor.model}</p>
          </div>
          <HealthBadge
            status={tractor.healthStatus || 'Healthy'}
            score={tractor.healthScore}
            size="sm"
          />
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <FiClock className="mx-auto text-gray-400 mb-1" />
            <p className="text-lg font-semibold text-gray-800">
              {tractor.totalUsageHours?.toFixed(1) || 0}
            </p>
            <p className="text-xs text-gray-500">Hours</p>
          </div>
          <div className="text-center">
            <FiDroplet className="mx-auto text-gray-400 mb-1" />
            <p className="text-lg font-semibold text-gray-800">
              {tractor.totalFuelConsumed?.toFixed(1) || 0}
            </p>
            <p className="text-xs text-gray-500">Liters</p>
          </div>
          <div className="text-center">
            <FiActivity className="mx-auto text-gray-400 mb-1" />
            <p className="text-lg font-semibold text-gray-800">
              {tractor.fuelEfficiency || 0}
            </p>
            <p className="text-xs text-gray-500">Efficiency</p>
          </div>
        </div>

        {/* Info */}
        <div className="border-t pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Purchase Date:</span>
            <span className="font-medium">{formatDate(tractor.purchaseDate)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Last Service:</span>
            <span className="font-medium">
              {tractor.lastServiceDate ? formatDate(tractor.lastServiceDate) : 'Not recorded'}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Status:</span>
            <span className={`font-medium ${
              tractor.status === 'Active' ? 'text-green-600' :
              tractor.status === 'Maintenance' ? 'text-yellow-600' : 'text-gray-600'
            }`}>
              {tractor.status}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-4 pt-4 border-t">
          <Link
            to={`/tractors/${tractor._id}`}
            className="flex-1 py-2 px-4 bg-gray-100 text-gray-700 rounded-lg text-center text-sm font-medium hover:bg-gray-200 transition-colors"
          >
            View Details
          </Link>
          <Link
            to={`/tractors/edit/${tractor._id}`}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <FiEdit2 />
          </Link>
          <button
            onClick={() => onDelete(tractor._id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <FiTrash2 />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TractorCard;
