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
    },
    purple: {
      header: "bg-purple-500/10",
      text: "text-purple-400",
    },
  };

  const colors = colorConfig[primaryColor];

  return (
    <div 
      className="border border-[#27272A] rounded-lg overflow-hidden"
      data-testid={`route-table-partition-${partitionId.toLowerCase()}`}
    >
      <div className={`px-4 py-3 ${colors.header} border-b border-[#27272A]`}>
        <h3 className={`text-xs font-bold uppercase tracking-widest ${colors.text}`}>
          Route Details ({routes.length} routes)
        </h3>
      </div>
      
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-[#27272A] hover:bg-transparent">
              <TableHead className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono h-10">
                <div className="flex items-center gap-2">
                  <Truck className="w-3 h-3" />
                  Vehicle
                </div>
              </TableHead>
              <TableHead className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono h-10">
                <div className="flex items-center gap-2">
                  <Route className="w-3 h-3" />
                  Distance
                </div>
              </TableHead>
              <TableHead className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono h-10">
                <div className="flex items-center gap-2">
                  <Clock className="w-3 h-3" />
                  Duration
                </div>
              </TableHead>
              <TableHead className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono h-10">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3 h-3" />
                  Stops
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {routes.map((route, index) => (
              <TableRow 
                key={index}
                className="route-row border-b border-[#27272A]/50 hover:bg-[#121212]"
                data-testid={`route-row-${index}-partition-${partitionId.toLowerCase()}`}
              >
                <TableCell className="font-mono text-sm text-white">
                  {route.vehicle_id || `Vehicle ${index + 1}`}
                </TableCell>
                <TableCell className={`font-mono text-sm ${colors.text}`}>
                  {formatDistance(route.distance)}
                </TableCell>
                <TableCell className="font-mono text-sm text-zinc-300">
                  {formatDuration(route.duration)}
                </TableCell>
                <TableCell className="font-mono text-sm text-zinc-300">
                  {route.stops || 0}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      {/* Summary Row */}
      <div className="px-4 py-3 bg-[#0A0A0A] border-t border-[#27272A] flex items-center justify-between">
        <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono">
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
