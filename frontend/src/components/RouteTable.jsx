import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Truck, MapPin, Route, Clock } from "lucide-react";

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

  const colorConfig = {
    blue: {
      header: "bg-blue-500/10",
      text: "text-blue-400",
      border: "border-blue-500/20",
    },
    purple: {
      header: "bg-purple-500/10",
      text: "text-purple-400",
      border: "border-purple-500/20",
    },
  };

  const colors = colorConfig[primaryColor];

  return (
    <div 
      className="bg-[#0f0f0f] border border-[#1f1f1f] rounded-xl overflow-hidden"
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
            <TableRow className="border-b border-[#1f1f1f] hover:bg-transparent">
              <TableHead className="text-xs text-zinc-500 font-medium h-10">
                <div className="flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5" />
                  Vehicle
                </div>
              </TableHead>
              <TableHead className="text-xs text-zinc-500 font-medium h-10">
                <div className="flex items-center gap-2">
                  <Route className="w-3.5 h-3.5" />
                  Distance
                </div>
              </TableHead>
              <TableHead className="text-xs text-zinc-500 font-medium h-10">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5" />
                  Duration
                </div>
              </TableHead>
              <TableHead className="text-xs text-zinc-500 font-medium h-10">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5" />
                  Stops
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {routes.map((route, index) => (
              <TableRow 
                key={index}
                className="route-row border-b border-[#1a1a1a]"
                data-testid={`route-row-${index}-partition-${partitionId.toLowerCase()}`}
              >
                <TableCell className="font-medium text-sm text-zinc-300">
                  {route.vehicle_id || `Vehicle ${index + 1}`}
                </TableCell>
                <TableCell className={`font-mono text-sm ${colors.text}`}>
                  {formatDistance(route.distance)}
                </TableCell>
                <TableCell className="font-mono text-sm text-zinc-400">
                  {formatDuration(route.duration)}
                </TableCell>
                <TableCell className="font-mono text-sm text-zinc-400">
                  {route.stops || 0}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      {/* Summary Row */}
      <div className="px-4 py-3 bg-[#0a0a0a] border-t border-[#1f1f1f] flex items-center justify-between">
        <span className="text-xs text-zinc-500 font-medium">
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
