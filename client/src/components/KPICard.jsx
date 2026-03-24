import React from 'react';

const KPICard = ({ title, value, subtitle, icon: Icon, color = 'blue', trend, trendValue }) => {
  const colorClasses = {
    blue: 'gradient-blue',
    red: 'gradient-red',
    green: 'gradient-green',
    yellow: 'gradient-yellow',
  };

  const trendColors = {
    up: 'text-green-500',
    down: 'text-red-500',
    neutral: 'text-gray-500',
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 card-hover">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
            {title}
          </p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
          )}
          {trend && (
            <div className={`mt-2 flex items-center text-sm ${trendColors[trend]}`}>
              {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
              <span className="ml-1">{trendValue}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
            <Icon className="text-white text-2xl" />
          </div>
        )}
      </div>
    </div>
  );
};

export default KPICard;
