import React from 'react';
import { FiAlertTriangle, FiAlertCircle, FiTool, FiChevronRight } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import HealthBadge from './HealthBadge';

const AlertCard = ({ alert }) => {
  const priorityConfig = {
    1: {
      icon: FiAlertTriangle,
      bg: 'bg-red-50',
      border: 'border-l-red-500',
      iconColor: 'text-red-500',
    },
    2: {
      icon: FiAlertCircle,
      bg: 'bg-yellow-50',
      border: 'border-l-yellow-500',
      iconColor: 'text-yellow-500',
    },
  };

  const config = priorityConfig[alert.priority] || priorityConfig[2];
  const Icon = config.icon;

  return (
    <div className={`${config.bg} border-l-4 ${config.border} rounded-r-lg p-4 card-hover`}>
      <div className="flex items-start">
        <Icon className={`${config.iconColor} text-xl mt-0.5 mr-3 flex-shrink-0`} />

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-gray-900">{alert.name}</h4>
            <HealthBadge status={alert.status} score={alert.healthScore} size="sm" />
          </div>

          <p className="text-sm text-gray-600 mb-3">{alert.model}</p>

          {/* Recommendations */}
          {alert.recommendations && alert.recommendations.length > 0 && (
            <div className="space-y-2">
              {alert.recommendations.slice(0, 2).map((rec, index) => (
                <div key={index} className="flex items-start text-sm">
                  <FiTool className="text-gray-400 mt-0.5 mr-2 flex-shrink-0" />
                  <div>
                    <span className={`
                      inline-block px-2 py-0.5 rounded text-xs font-medium mr-2
                      ${rec.priority === 'Critical' ? 'bg-red-100 text-red-700' :
                        rec.priority === 'High' ? 'bg-orange-100 text-orange-700' :
                        rec.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'}
                    `}>
                      {rec.priority}
                    </span>
                    <span className="text-gray-600">{rec.action}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* View Details */}
          <Link
            to={`/tractors/${alert.tractorId}`}
            className="inline-flex items-center mt-3 text-sm font-medium text-red-600 hover:text-red-700"
          >
            View Details
            <FiChevronRight className="ml-1" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AlertCard;
