import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Loader2, Key, Hash, Download, AlertCircle, Truck, Route, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import MetricsGrid from "@/components/MetricsGrid";
import RouteTable from "@/components/RouteTable";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PartitionContainer = ({ partitionId, data, setData, otherData, primaryColor }) => {
  const [apiKey, setApiKey] = useState("");
  const [requestId, setRequestId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const colorConfig = {
    blue: {
      gradient: "partition-a-gradient",
      border: "border-blue-500/30",
      borderHover: "hover:border-blue-500/50",
      text: "text-blue-400",
      bg: "bg-blue-500",
      ring: "focus:ring-blue-500/50",
    },
    purple: {
      gradient: "partition-b-gradient",
      border: "border-purple-500/30",
      borderHover: "hover:border-purple-500/50",
      text: "text-purple-400",
      bg: "bg-purple-500",
      ring: "focus:ring-purple-500/50",
    },
  };

  const colors = colorConfig[primaryColor];

  const fetchResults = async () => {
    if (!apiKey.trim()) {
      toast.error("Please enter your API key");
      return;
    }
    if (!requestId.trim()) {
      toast.error("Please enter a Request ID");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.get(`${API}/optimization/result`, {
        params: {
          request_id: requestId.trim(),
          api_key: apiKey.trim(),
        },
      });

      setData(response.data);
      toast.success(`Results loaded for Partition ${partitionId}`);
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message || "Failed to fetch results";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setData(null);
    setError(null);
    toast.info(`Partition ${partitionId} cleared`);
  };

  return (
    <div
      className={`flex flex-col bg-[#0A0A0A] border border-[#27272A] rounded-lg overflow-hidden ${colors.gradient}`}
      data-testid={`partition-container-${partitionId.toLowerCase()}`}
    >
      {/* Partition Header */}
      <div className="glass-header px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 ${colors.bg} rounded flex items-center justify-center`}>
            <span className="text-white font-bold text-sm">{partitionId}</span>
          </div>
          <div>
            <h2 className={`partition-header text-sm ${colors.text}`}>
              Partition {partitionId}
            </h2>
            <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">
              {data ? "Results Loaded" : "Enter credentials"}
            </p>
          </div>
        </div>
        {data && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearResults}
            className="text-xs text-zinc-500 hover:text-white"
            data-testid={`clear-button-partition-${partitionId.toLowerCase()}`}
          >
            Clear
          </Button>
        )}
      </div>

      {/* Input Section */}
      <div className="p-4 border-b border-[#27272A] space-y-3">
        <div className="space-y-2">
          <Label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono flex items-center gap-2">
            <Key className="w-3 h-3" />
            API Key
          </Label>
          <Input
            type="password"
            placeholder="Enter NextBillion.ai API Key"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className={`custom-input h-9 ${colors.ring}`}
            data-testid={`api-key-input-partition-${partitionId.toLowerCase()}`}
          />
        </div>

        <div className="space-y-2">
          <Label className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono flex items-center gap-2">
            <Hash className="w-3 h-3" />
            Request ID
          </Label>
          <Input
            type="text"
            placeholder="Enter Request ID"
            value={requestId}
            onChange={(e) => setRequestId(e.target.value)}
            className={`custom-input h-9 ${colors.ring}`}
            data-testid={`request-id-input-partition-${partitionId.toLowerCase()}`}
          />
        </div>

        <Button
          onClick={fetchResults}
          disabled={loading}
          className={`w-full fetch-btn h-9 ${colors.bg} hover:opacity-90`}
          data-testid={`fetch-results-button-partition-${partitionId.toLowerCase()}`}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Fetching...
            </>
          ) : (
            <>
              <Download className="w-4 h-4 mr-2" />
              Fetch Results
            </>
          )}
        </Button>
      </div>

      {/* Results Section */}
      <ScrollArea className="flex-1 h-[400px] partition-scroll">
        <div className="p-4">
          {loading && (
            <div className="space-y-4" data-testid={`loading-skeleton-partition-${partitionId.toLowerCase()}`}>
              <div className="grid grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-20 bg-[#121212]" />
                ))}
              </div>
              <Skeleton className="h-40 bg-[#121212]" />
            </div>
          )}

          {error && !loading && (
            <div 
              className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-lg"
              data-testid={`error-message-partition-${partitionId.toLowerCase()}`}
            >
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <div>
                <p className="text-sm text-red-400 font-medium">Error Loading Results</p>
                <p className="text-xs text-red-400/70 mt-1">{error}</p>
              </div>
            </div>
          )}

          {!loading && !error && !data && (
            <div 
              className="text-center py-12"
              data-testid={`empty-state-partition-${partitionId.toLowerCase()}`}
            >
              <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-[#121212] flex items-center justify-center border border-[#27272A]`}>
                <Route className={`w-8 h-8 ${colors.text}`} />
              </div>
              <p className="text-zinc-500 text-sm mb-2">No Results Yet</p>
              <p className="text-zinc-600 text-xs">
                Enter your API key and Request ID to fetch optimization results
              </p>
            </div>
          )}

          {!loading && data && (
            <div className="space-y-4" data-testid={`results-partition-${partitionId.toLowerCase()}`}>
              {/* Metrics Grid */}
              <MetricsGrid 
                data={data} 
                otherData={otherData} 
                partitionId={partitionId}
                primaryColor={primaryColor}
              />

              {/* Route Table */}
              {data.routes && data.routes.length > 0 && (
                <RouteTable 
                  routes={data.routes} 
                  partitionId={partitionId}
                  primaryColor={primaryColor}
                />
              )}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default PartitionContainer;
