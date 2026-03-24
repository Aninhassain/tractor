import React from 'react';

const HealthBadge = ({ status, score, showScore = true, size = 'md' }) => {
  const statusConfig = {
    Healthy: {
      bg: 'bg-green-100',
      text: 'text-green-800',
      border: 'border-green-200',
      dot: 'bg-green-500',
    },
    Warning: {
      bg: 'bg-yellow-100',
      text: 'text-yellow-800',
      border: 'border-yellow-200',
      dot: 'bg-yellow-500',
    },
    Critical: {
      bg: 'bg-red-100',
      text: 'text-red-800',
      border: 'border-red-200',
      dot: 'bg-red-500',
    },
  };

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  const config = statusConfig[status] || statusConfig.Healthy;

  return (
    <span className={`
      inline-flex items-center rounded-full font-medium border
      ${config.bg} ${config.text} ${config.border} ${sizeClasses[size]}
    `}>
      <span className={`w-2 h-2 rounded-full mr-2 ${config.dot} ${status === 'Critical' ? 'status-pulse' : ''}`} />
      {status}
      {showScore && score !== undefined && (
        <span className="ml-1.5 font-bold">({score})</span>
      )}
    </span>
  );
};

export default HealthBadge;
