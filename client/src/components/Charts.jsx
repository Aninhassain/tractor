import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

// Color palette
const COLORS = {
  primary: '#cc0000',
  secondary: '#3b82f6',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
};

const HEALTH_COLORS = {
  Healthy: '#10b981',
  Warning: '#f59e0b',
  Critical: '#ef4444',
};

// Usage Over Time Chart
export const UsageChart = ({ data }) => {
  const formattedData = data?.map(item => ({
    date: item._id,
    hours: item.totalHours?.toFixed(1) || 0,
    fuel: item.totalFuel?.toFixed(1) || 0,
  })) || [];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={formattedData}>
        <defs>
          <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3} />
            <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorFuel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={COLORS.secondary} stopOpacity={0.3} />
            <stop offset="95%" stopColor={COLORS.secondary} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 12 }}
          tickFormatter={(value) => value?.slice(5) || ''}
        />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
          }}
        />
        <Legend />
        <Area
          type="monotone"
          dataKey="hours"
          name="Hours Used"
          stroke={COLORS.primary}
          fill="url(#colorHours)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="fuel"
          name="Fuel (L)"
          stroke={COLORS.secondary}
          fill="url(#colorFuel)"
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

// Fuel Consumption Trend Chart
export const FuelTrendChart = ({ data }) => {
  const formattedData = data?.map(item => ({
    date: item._id,
    fuel: item.totalFuel?.toFixed(1) || 0,
    efficiency: item.avgEfficiency?.toFixed(2) || 0,
  })) || [];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={formattedData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 12 }}
          tickFormatter={(value) => value?.slice(5) || ''}
        />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
          }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="fuel"
          name="Fuel Consumed (L)"
          stroke={COLORS.warning}
          strokeWidth={2}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

// Tractor Performance Comparison
export const PerformanceComparisonChart = ({ data }) => {
  const formattedData = data?.map(item => ({
    name: item.tractorName?.split(' ').slice(0, 2).join(' ') || 'Unknown',
    hours: item.totalHours?.toFixed(1) || 0,
    fuel: item.totalFuel?.toFixed(1) || 0,
  })) || [];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={formattedData} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis type="number" tick={{ fontSize: 12 }} />
        <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} width={100} />
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
          }}
        />
        <Legend />
        <Bar dataKey="hours" name="Hours Used" fill={COLORS.primary} radius={[0, 4, 4, 0]} />
        <Bar dataKey="fuel" name="Fuel (L)" fill={COLORS.secondary} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};

// Health Distribution Pie Chart
export const HealthDistributionChart = ({ healthy, warning, critical }) => {
  const data = [
    { name: 'Healthy', value: healthy || 0 },
    { name: 'Warning', value: warning || 0 },
    { name: 'Critical', value: critical || 0 },
  ].filter(item => item.value > 0);

  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={5}
          dataKey="value"
          label={({ name, value }) => `${name}: ${value}`}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={HEALTH_COLORS[entry.name]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
          }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
};

// Health Score Gauge
export const HealthGauge = ({ score }) => {
  const data = [
    { name: 'score', value: score },
    { name: 'remaining', value: 100 - score },
  ];

  const getColor = (score) => {
    if (score > 70) return HEALTH_COLORS.Healthy;
    if (score >= 40) return HEALTH_COLORS.Warning;
    return HEALTH_COLORS.Critical;
  };

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={180}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="100%"
            startAngle={180}
            endAngle={0}
            innerRadius={60}
            outerRadius={80}
            paddingAngle={0}
            dataKey="value"
          >
            <Cell fill={getColor(score)} />
            <Cell fill="#e5e7eb" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center">
        <p className="text-3xl font-bold text-gray-900">{score}</p>
        <p className="text-sm text-gray-500">Health Score</p>
      </div>
    </div>
  );
};
