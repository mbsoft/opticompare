import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import { BarChart3, Target } from "lucide-react";

const ComparisonCharts = ({ dataA, dataB, labelA, labelB }) => {
  // Prepare bar chart data
  const barChartData = [
    {
      metric: "Distance (km)",
      [labelA]: (dataA?.total_distance || 0) / 1000,
      [labelB]: (dataB?.total_distance || 0) / 1000,
    },
    {
      metric: "Duration (min)",
      [labelA]: (dataA?.total_duration || 0) / 60,
      [labelB]: (dataB?.total_duration || 0) / 60,
    },
    {
      metric: "Vehicles",
      [labelA]: dataA?.total_vehicles || 0,
      [labelB]: dataB?.total_vehicles || 0,
    },
    {
      metric: "Cost",
      [labelA]: dataA?.total_cost || 0,
      [labelB]: dataB?.total_cost || 0,
    },
    {
      metric: "Utilization %",
      [labelA]: dataA?.utilization_percent || 0,
      [labelB]: dataB?.utilization_percent || 0,
    },
    {
      metric: "Cost/kg",
      [labelA]: dataA?.cost_per_kg || 0,
      [labelB]: dataB?.cost_per_kg || 0,
    },
  ];

  // Prepare route comparison data
  const maxRoutes = Math.max(
    dataA?.routes?.length || 0,
    dataB?.routes?.length || 0
  );

  const routeComparisonData = [];
  for (let i = 0; i < maxRoutes; i++) {
    routeComparisonData.push({
      route: `Route ${i + 1}`,
      [`${labelA}`]: ((dataA?.routes?.[i]?.distance || 0) / 1000).toFixed(2),
      [`${labelB}`]: ((dataB?.routes?.[i]?.distance || 0) / 1000).toFixed(2),
    });
  }

  // Normalize data for radar chart
  const normalizeValue = (value, maxValue) => {
    if (maxValue === 0) return 0;
    return ((value / maxValue) * 100).toFixed(0);
  };

  const maxDistance = Math.max(dataA?.total_distance || 0, dataB?.total_distance || 0);
  const maxDuration = Math.max(dataA?.total_duration || 0, dataB?.total_duration || 0);
  const maxVehicles = Math.max(dataA?.total_vehicles || 0, dataB?.total_vehicles || 0);
  const maxCost = Math.max(dataA?.total_cost || 0, dataB?.total_cost || 0);
  const maxUtilization = Math.max(dataA?.utilization_percent || 0, dataB?.utilization_percent || 0);
  const maxRouteCount = Math.max(dataA?.routes?.length || 0, dataB?.routes?.length || 0);

  const radarData = [
    {
      metric: "Distance",
      A: normalizeValue(dataA?.total_distance || 0, maxDistance),
      B: normalizeValue(dataB?.total_distance || 0, maxDistance),
    },
    {
      metric: "Duration",
      A: normalizeValue(dataA?.total_duration || 0, maxDuration),
      B: normalizeValue(dataB?.total_duration || 0, maxDuration),
    },
    {
      metric: "Vehicles",
      A: normalizeValue(dataA?.total_vehicles || 0, maxVehicles),
      B: normalizeValue(dataB?.total_vehicles || 0, maxVehicles),
    },
    {
      metric: "Cost",
      A: normalizeValue(dataA?.total_cost || 0, maxCost),
      B: normalizeValue(dataB?.total_cost || 0, maxCost),
    },
    {
      metric: "Utilization",
      A: dataA?.utilization_percent || 0,
      B: dataB?.utilization_percent || 0,
    },
    {
      metric: "Routes",
      A: normalizeValue(dataA?.routes?.length || 0, maxRouteCount),
      B: normalizeValue(dataB?.routes?.length || 0, maxRouteCount),
    },
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-lg">
          <p className="text-xs text-slate-500 font-medium mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm font-semibold" style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(2) : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div 
      className="space-y-6 animate-fadeIn"
      data-testid="comparison-charts"
    >
      {/* Overview Comparison */}
      <div className="comparison-section overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
          <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center">
            <BarChart3 className="w-4.5 h-4.5 text-amber-600" />
          </div>
          <div>
            <h3 className="section-title text-base">
              Metrics Comparison
            </h3>
            <p className="text-xs text-slate-400">
              <span className="text-blue-500 font-medium">{labelA}</span>
              {" vs "}
              <span className="text-purple-500 font-medium">{labelB}</span>
            </p>
          </div>
        </div>
        <div className="p-5" data-testid="bar-chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis 
                dataKey="metric" 
                tick={{ fill: '#64748b', fontSize: 12, fontFamily: 'Inter' }}
                axisLine={{ stroke: '#e2e8f0' }}
              />
              <YAxis 
                tick={{ fill: '#64748b', fontSize: 12, fontFamily: 'Inter' }}
                axisLine={{ stroke: '#e2e8f0' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{ 
                  paddingTop: '20px',
                  fontFamily: 'Inter',
                  fontSize: '13px'
                }}
              />
              <Bar 
                dataKey={labelA}
                fill="#3b82f6" 
                radius={[6, 6, 0, 0]}
                maxBarSize={50}
              />
              <Bar 
                dataKey={labelB}
                fill="#a855f7" 
                radius={[6, 6, 0, 0]}
                maxBarSize={50}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Route-wise Comparison */}
      {routeComparisonData.length > 0 && (
        <div className="comparison-section overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center">
              <Target className="w-4.5 h-4.5 text-emerald-600" />
            </div>
            <div>
              <h3 className="section-title text-base">
                Route-wise Distance Comparison
              </h3>
              <p className="text-xs text-slate-400">
                Distance in kilometers per route
              </p>
            </div>
          </div>
          <div className="p-5" data-testid="route-comparison-chart-container">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={routeComparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="route" 
                  tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'Inter' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis 
                  tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'Inter' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  label={{ value: 'km', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ 
                    paddingTop: '15px',
                    fontFamily: 'Inter',
                    fontSize: '12px'
                  }}
                />
                <Bar 
                  dataKey={labelA}
                  fill="#3b82f6" 
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                />
                <Bar 
                  dataKey={labelB}
                  fill="#a855f7" 
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Radar Comparison */}
      <div className="comparison-section overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-50 rounded-lg flex items-center justify-center">
            <Target className="w-4.5 h-4.5 text-indigo-600" />
          </div>
          <div>
            <h3 className="section-title text-base">
              Performance Overview
            </h3>
            <p className="text-xs text-slate-400">
              Normalized comparison (0-100 scale)
            </p>
          </div>
        </div>
        <div className="p-5 flex justify-center" data-testid="radar-chart-container">
          <ResponsiveContainer width="100%" height={350}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis 
                dataKey="metric" 
                tick={{ fill: '#64748b', fontSize: 12, fontFamily: 'Inter' }}
              />
              <PolarRadiusAxis 
                angle={30} 
                domain={[0, 100]}
                tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'Inter' }}
              />
              <Radar
                name={labelA}
                dataKey="A"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.25}
                strokeWidth={2}
              />
              <Radar
                name={labelB}
                dataKey="B"
                stroke="#a855f7"
                fill="#a855f7"
                fillOpacity={0.25}
                strokeWidth={2}
              />
              <Legend 
                wrapperStyle={{ 
                  paddingTop: '20px',
                  fontFamily: 'Inter',
                  fontSize: '13px'
                }}
              />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default ComparisonCharts;
