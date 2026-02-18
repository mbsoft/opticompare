import { Truck, Route, Clock, DollarSign, AlertTriangle, TrendingUp, TrendingDown, Minus } from "lucide-react";

const MetricsGrid = ({ data, otherData, partitionId, primaryColor }) => {
  const formatDuration = (seconds) => {
    if (!seconds) return "0s";
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hrs > 0) return `${hrs}h ${mins}m`;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
  };

  const formatDistance = (meters) => {
    if (!meters) return "0 m";
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(1)} km`;
    }
    return `${meters.toFixed(0)} m`;
  };

  const getComparisonClass = (value, otherValue, lowerIsBetter = true) => {
    if (!otherData || otherValue === undefined || otherValue === null) return "";
    
    const diff = value - otherValue;
    if (Math.abs(diff) < 0.01) return "text-zinc-400";
    
    if (lowerIsBetter) {
      return diff < 0 ? "text-emerald-400" : "text-red-400";
    } else {
      return diff > 0 ? "text-emerald-400" : "text-red-400";
    }
  };

  const getComparisonIcon = (value, otherValue, lowerIsBetter = true) => {
    if (!otherData || otherValue === undefined || otherValue === null) return null;
    
    const diff = value - otherValue;
    if (Math.abs(diff) < 0.01) return <Minus className="w-3 h-3 text-zinc-500" />;
    
    if (lowerIsBetter) {
      return diff < 0 
        ? <TrendingDown className="w-3 h-3 text-emerald-400" />
        : <TrendingUp className="w-3 h-3 text-red-400" />;
    } else {
      return diff > 0 
        ? <TrendingUp className="w-3 h-3 text-emerald-400" />
        : <TrendingDown className="w-3 h-3 text-red-400" />;
    }
  };

  const colorConfig = {
    blue: "text-blue-400",
    purple: "text-purple-400",
  };

  const metrics = [
    {
      label: "Total Distance",
      value: formatDistance(data.total_distance),
      rawValue: data.total_distance,
      otherRawValue: otherData?.total_distance,
      icon: Route,
      lowerIsBetter: true,
    },
    {
      label: "Total Duration",
      value: formatDuration(data.total_duration),
      rawValue: data.total_duration,
      otherRawValue: otherData?.total_duration,
      icon: Clock,
      lowerIsBetter: true,
    },
    {
      label: "Vehicles Used",
      value: data.total_vehicles || 0,
      rawValue: data.total_vehicles,
      otherRawValue: otherData?.total_vehicles,
      icon: Truck,
      lowerIsBetter: true,
    },
    {
      label: "Total Cost",
      value: data.total_cost?.toLocaleString() || 0,
      rawValue: data.total_cost,
      otherRawValue: otherData?.total_cost,
      icon: DollarSign,
      lowerIsBetter: true,
    },
  ];

  // Add unassigned if present
  if (data.unassigned_jobs > 0) {
    metrics.push({
      label: "Unassigned",
      value: data.unassigned_jobs,
      rawValue: data.unassigned_jobs,
      otherRawValue: otherData?.unassigned_jobs,
      icon: AlertTriangle,
      lowerIsBetter: true,
      isWarning: true,
    });
  }

  return (
    <div 
      className="grid grid-cols-2 gap-3"
      data-testid={`metrics-grid-partition-${partitionId.toLowerCase()}`}
    >
      {metrics.map((metric, index) => (
        <div
          key={metric.label}
          className={`p-4 bg-[#121212] border border-[#27272A] rounded transition-colors hover:border-opacity-50 ${
            metric.isWarning ? "border-amber-500/30" : ""
          }`}
          data-testid={`metric-card-${metric.label.toLowerCase().replace(/\s+/g, "-")}-partition-${partitionId.toLowerCase()}`}
        >
          <div className="flex items-center justify-between mb-2">
            <metric.icon className={`w-4 h-4 ${metric.isWarning ? "text-amber-400" : "text-zinc-500"}`} />
            {getComparisonIcon(metric.rawValue, metric.otherRawValue, metric.lowerIsBetter)}
          </div>
          <div className={`metric-value ${metric.isWarning ? "text-amber-400" : colorConfig[primaryColor]} ${getComparisonClass(metric.rawValue, metric.otherRawValue, metric.lowerIsBetter)}`}>
            {metric.value}
          </div>
          <div className="metric-label mt-1">
            {metric.label}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MetricsGrid;
