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

const ComparisonCharts = ({ dataA, dataB }) => {
  // Prepare bar chart data
  const barChartData = [
    {
      metric: "Distance (km)",
      "Partition A": (dataA?.total_distance || 0) / 1000,
      "Partition B": (dataB?.total_distance || 0) / 1000,
    },
    {
      metric: "Duration (min)",
      "Partition A": (dataA?.total_duration || 0) / 60,
      "Partition B": (dataB?.total_duration || 0) / 60,
    },
    {
      metric: "Vehicles",
      "Partition A": dataA?.total_vehicles || 0,
      "Partition B": dataB?.total_vehicles || 0,
    },
    {
      metric: "Jobs",
      "Partition A": dataA?.total_jobs || 0,
      "Partition B": dataB?.total_jobs || 0,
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
      "A Distance": ((dataA?.routes?.[i]?.distance || 0) / 1000).toFixed(2),
      "B Distance": ((dataB?.routes?.[i]?.distance || 0) / 1000).toFixed(2),
      "A Duration": ((dataA?.routes?.[i]?.duration || 0) / 60).toFixed(1),
      "B Duration": ((dataB?.routes?.[i]?.duration || 0) / 60).toFixed(1),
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
  const maxJobs = Math.max(dataA?.total_jobs || 0, dataB?.total_jobs || 0);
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
      metric: "Jobs",
      A: normalizeValue(dataA?.total_jobs || 0, maxJobs),
      B: normalizeValue(dataB?.total_jobs || 0, maxJobs),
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
        <div className="bg-[#0A0A0A] border border-[#27272A] rounded p-3 shadow-lg">
          <p className="text-xs text-zinc-400 font-mono uppercase mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm font-mono" style={{ color: entry.color }}>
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
      className="space-y-6"
      data-testid="comparison-charts"
    >
      {/* Overview Comparison */}
      <div className="bg-[#0A0A0A] border border-[#27272A] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[#27272A] flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-zinc-500" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">
            Metrics Comparison
          </h3>
        </div>
        <div className="p-4" data-testid="bar-chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
              <XAxis 
                dataKey="metric" 
                tick={{ fill: '#71717A', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#27272A' }}
              />
              <YAxis 
                tick={{ fill: '#71717A', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#27272A' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{ 
                  paddingTop: '20px',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '11px'
                }}
              />
              <Bar 
                dataKey="Partition A" 
                fill="#3B82F6" 
                radius={[4, 4, 0, 0]}
                maxBarSize={50}
              />
              <Bar 
                dataKey="Partition B" 
                fill="#A855F7" 
                radius={[4, 4, 0, 0]}
                maxBarSize={50}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Route-wise Comparison */}
      {routeComparisonData.length > 0 && (
        <div className="bg-[#0A0A0A] border border-[#27272A] rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[#27272A] flex items-center gap-2">
            <Target className="w-4 h-4 text-zinc-500" />
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">
              Route-wise Distance Comparison (km)
            </h3>
          </div>
          <div className="p-4" data-testid="route-comparison-chart-container">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={routeComparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                <XAxis 
                  dataKey="route" 
                  tick={{ fill: '#71717A', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#27272A' }}
                />
                <YAxis 
                  tick={{ fill: '#71717A', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#27272A' }}
                  label={{ value: 'km', angle: -90, position: 'insideLeft', fill: '#71717A', fontSize: 10 }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ 
                    paddingTop: '15px',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '10px'
                  }}
                />
                <Bar 
                  dataKey="A Distance" 
                  fill="#3B82F6" 
                  radius={[2, 2, 0, 0]}
                  maxBarSize={40}
                  name="Partition A"
                />
                <Bar 
                  dataKey="B Distance" 
                  fill="#A855F7" 
                  radius={[2, 2, 0, 0]}
                  maxBarSize={40}
                  name="Partition B"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Radar Comparison */}
      <div className="bg-[#0A0A0A] border border-[#27272A] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[#27272A] flex items-center gap-2">
          <Target className="w-4 h-4 text-zinc-500" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">
            Normalized Performance Radar
          </h3>
        </div>
        <div className="p-4 flex justify-center" data-testid="radar-chart-container">
          <ResponsiveContainer width="100%" height={350}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#27272A" />
              <PolarAngleAxis 
                dataKey="metric" 
                tick={{ fill: '#71717A', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              />
              <PolarRadiusAxis 
                angle={30} 
                domain={[0, 100]}
                tick={{ fill: '#52525B', fontSize: 9, fontFamily: 'JetBrains Mono' }}
              />
              <Radar
                name="Partition A"
                dataKey="A"
                stroke="#3B82F6"
                fill="#3B82F6"
                fillOpacity={0.3}
              />
              <Radar
                name="Partition B"
                dataKey="B"
                stroke="#A855F7"
                fill="#A855F7"
                fillOpacity={0.3}
              />
              <Legend 
                wrapperStyle={{ 
                  paddingTop: '20px',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '11px'
                }}
              />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="px-4 pb-4">
          <p className="text-[10px] text-zinc-600 font-mono text-center">
            Values normalized to percentage (0-100) for comparison
          </p>
        </div>
      </div>
    </div>
  );
};

export default ComparisonCharts;
