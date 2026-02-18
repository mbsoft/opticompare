import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Truck, MapPin, Route, Clock, Percent } from "lucide-react";

const RouteTable = ({ routes, partitionId, primaryColor }) => {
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

  const getUtilizationColor = (utilization) => {
    if (utilization >= 80) return "text-emerald-600 bg-emerald-50";
    if (utilization >= 50) return "text-amber-600 bg-amber-50";
    return "text-red-500 bg-red-50";
  };

  const colorConfig = {
    blue: {
      header: "bg-blue-50",
      text: "text-blue-600",
      border: "border-blue-100",
    },
    purple: {
      header: "bg-purple-50",
      text: "text-purple-600",
      border: "border-purple-100",
    },
  };

  const colors = colorConfig[primaryColor];

  return (
    <div 
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      data-testid={`route-table-partition-${partitionId.toLowerCase()}`}
    >
      <div className={`px-4 py-3 ${colors.header} border-b ${colors.border}`}>
        <h3 className={`text-sm font-semibold ${colors.text}`}>
          Route Details ({routes.length} routes)
        </h3>
      </div>
      
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-slate-100 hover:bg-transparent">
              <TableHead className="text-xs text-slate-500 font-medium h-10">
                <div className="flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5" />
                  Vehicle
                </div>
              </TableHead>
              <TableHead className="text-xs text-slate-500 font-medium h-10">
                <div className="flex items-center gap-2">
                  <Route className="w-3.5 h-3.5" />
                  Distance
                </div>
              </TableHead>
              <TableHead className="text-xs text-slate-500 font-medium h-10">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5" />
                  Duration
                </div>
              </TableHead>
              <TableHead className="text-xs text-slate-500 font-medium h-10">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5" />
                  Stops
                </div>
              </TableHead>
              <TableHead className="text-xs text-slate-500 font-medium h-10">
                <div className="flex items-center gap-2">
                  <Percent className="w-3.5 h-3.5" />
                  Utilization
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {routes.map((route, index) => (
              <TableRow 
                key={index}
                className="route-row border-b border-slate-50"
                data-testid={`route-row-${index}-partition-${partitionId.toLowerCase()}`}
              >
                <TableCell className="font-medium text-sm text-slate-700">
                  {route.vehicle_id || `Vehicle ${index + 1}`}
                </TableCell>
                <TableCell className={`font-mono text-sm ${colors.text}`}>
                  {formatDistance(route.distance)}
                </TableCell>
                <TableCell className="font-mono text-sm text-slate-600">
                  {formatDuration(route.duration)}
                </TableCell>
                <TableCell className="font-mono text-sm text-slate-600">
                  {route.stops || 0}
                </TableCell>
                <TableCell>
                  <span className={`font-mono text-xs font-semibold px-2 py-1 rounded ${getUtilizationColor(route.utilization || 0)}`}>
                    {route.utilization || 0}%
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      {/* Summary Row */}
      <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs text-slate-500 font-medium">
          Total Routes
        </span>
        <span className={`font-mono text-sm font-bold ${colors.text}`}>
          {routes.length}
        </span>
      </div>
    </div>
  );
};

export default RouteTable;
