import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Loader2, Key, Hash, Download, AlertCircle, Route, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import MetricsGrid from "@/components/MetricsGrid";
import RouteTable from "@/components/RouteTable";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PartitionContainer = ({ partitionId, data, setData, otherData, primaryColor, description, setDescription }) => {
  const [apiKey, setApiKey] = useState("");
  const [requestId, setRequestId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const colorConfig = {
    blue: {
      gradient: "partition-a",
      border: "border-blue-500/20",
      borderHover: "hover:border-blue-500/30",
      text: "text-blue-400",
      textLight: "text-blue-400",
      bg: "bg-gradient-to-br from-blue-500 to-blue-600",
      bgLight: "bg-blue-500/10",
      ring: "focus:ring-blue-500/20 focus:border-blue-500/50",
      btnClass: "btn-primary-a",
      badge: "badge-blue",
    },
    purple: {
      gradient: "partition-b",
      border: "border-purple-500/20",
      borderHover: "hover:border-purple-500/30",
      text: "text-purple-400",
      textLight: "text-purple-400",
      bg: "bg-gradient-to-br from-purple-500 to-purple-600",
      bgLight: "bg-purple-500/10",
      ring: "focus:ring-purple-500/20 focus:border-purple-500/50",
      btnClass: "btn-primary-b",
      badge: "badge-purple",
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
      toast.success(`Results loaded for ${description || `Partition ${partitionId}`}`);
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
    toast.info(`${description || `Partition ${partitionId}`} cleared`);
  };

  return (
    <div
      className={`flex flex-col bg-[#0f0f0f] rounded-2xl shadow-sm overflow-hidden ${colors.gradient} card-hover`}
      data-testid={`partition-container-${partitionId.toLowerCase()}`}
    >
      {/* Partition Header */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-[#1f1f1f]">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 ${colors.bg} rounded-xl flex items-center justify-center shadow-lg`}>
            <span className="text-white font-bold text-sm">{partitionId}</span>
          </div>
          <div>
            <h2 className={`partition-header text-base ${colors.text}`}>
              {description || `Partition ${partitionId}`}
            </h2>
            <p className="text-xs text-zinc-500 font-medium">
              {data ? "Results Loaded" : "Enter credentials to fetch"}
            </p>
          </div>
        </div>
        {data && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearResults}
            className="text-xs text-zinc-500 hover:text-white hover:bg-[#1f1f1f]"
            data-testid={`clear-button-partition-${partitionId.toLowerCase()}`}
          >
            Clear
          </Button>
        )}
      </div>

      {/* Input Section */}
      <div className="p-5 border-b border-[#1f1f1f] space-y-4">
        {/* Description Field */}
        <div className="space-y-2">
          <Label className="text-xs text-zinc-500 font-medium flex items-center gap-2">
            <FileText className="w-3.5 h-3.5" />
            Description (Optional)
          </Label>
          <Textarea
            placeholder={`e.g., "Scenario 1 - Morning Routes" or "Test Run #42"`}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`custom-input min-h-[60px] resize-none ${colors.ring}`}
            data-testid={`description-input-partition-${partitionId.toLowerCase()}`}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-xs text-zinc-500 font-medium flex items-center gap-2">
              <Key className="w-3.5 h-3.5" />
              API Key
            </Label>
            <Input
              type="password"
              placeholder="Enter API Key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className={`custom-input h-10 ${colors.ring}`}
              data-testid={`api-key-input-partition-${partitionId.toLowerCase()}`}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs text-zinc-500 font-medium flex items-center gap-2">
              <Hash className="w-3.5 h-3.5" />
              Request ID
            </Label>
            <Input
              type="text"
              placeholder="Enter Request ID"
              value={requestId}
              onChange={(e) => setRequestId(e.target.value)}
              className={`custom-input h-10 ${colors.ring}`}
              data-testid={`request-id-input-partition-${partitionId.toLowerCase()}`}
            />
          </div>
        </div>

        <Button
          onClick={fetchResults}
          disabled={loading}
          className={`w-full fetch-btn h-11 text-white ${colors.btnClass}`}
          data-testid={`fetch-results-button-partition-${partitionId.toLowerCase()}`}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Fetching Results...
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
      <ScrollArea className="flex-1 h-[380px] partition-scroll">
        <div className="p-5">
          {loading && (
            <div className="space-y-4" data-testid={`loading-skeleton-partition-${partitionId.toLowerCase()}`}>
              <div className="grid grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-24 bg-[#141414] rounded-xl" />
                ))}
              </div>
              <Skeleton className="h-40 bg-[#141414] rounded-xl" />
            </div>
          )}

          {error && !loading && (
            <div 
              className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl"
              data-testid={`error-message-partition-${partitionId.toLowerCase()}`}
            >
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-red-400 font-semibold">Error Loading Results</p>
                <p className="text-xs text-red-400/70 mt-1">{error}</p>
              </div>
            </div>
          )}

          {!loading && !error && !data && (
            <div 
              className="text-center py-12"
              data-testid={`empty-state-partition-${partitionId.toLowerCase()}`}
            >
              <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl ${colors.bgLight} flex items-center justify-center`}>
                <Route className={`w-8 h-8 ${colors.textLight}`} />
              </div>
              <p className="text-zinc-300 font-semibold mb-1">No Results Yet</p>
              <p className="text-zinc-500 text-sm">
                Enter your API key and Request ID to fetch optimization results
              </p>
            </div>
          )}

          {!loading && data && (
            <div className="space-y-5 animate-fadeIn" data-testid={`results-partition-${partitionId.toLowerCase()}`}>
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
