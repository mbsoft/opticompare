import { useState } from "react";
import { GitCompare, TrendingUp, TrendingDown, Minus, Sparkles } from "lucide-react";
import PartitionContainer from "@/components/PartitionContainer";
import ComparisonCharts from "@/components/ComparisonCharts";

const ComparisonDashboard = () => {
  const [dataA, setDataA] = useState(null);
  const [dataB, setDataB] = useState(null);
  const [descriptionA, setDescriptionA] = useState("");
  const [descriptionB, setDescriptionB] = useState("");

  const getComparisonIndicator = (valueA, valueB, lowerIsBetter = true) => {
    if (!valueA || !valueB) return null;
    
    const diff = valueA - valueB;
    const percentDiff = valueB !== 0 ? ((diff / valueB) * 100).toFixed(1) : 0;
    
    if (Math.abs(diff) < 0.01) {
      return { icon: Minus, color: "text-slate-400", text: "Equal" };
    }
    
    if (lowerIsBetter) {
      if (diff < 0) {
        return { icon: TrendingDown, color: "text-emerald-600", text: `${Math.abs(percentDiff)}% better` };
      }
      return { icon: TrendingUp, color: "text-red-500", text: `${Math.abs(percentDiff)}% worse` };
    } else {
      if (diff > 0) {
        return { icon: TrendingUp, color: "text-emerald-600", text: `${Math.abs(percentDiff)}% better` };
      }
      return { icon: TrendingDown, color: "text-red-500", text: `${Math.abs(percentDiff)}% worse` };
    }
  };

  const bothHaveData = dataA && dataB;
  const labelA = descriptionA || "Partition A";
  const labelB = descriptionB || "Partition B";

  return (
    <div className="min-h-screen pattern-bg" data-testid="comparison-dashboard">
      {/* Header */}
      <header className="glass-header sticky top-0 z-50 px-6 py-4" data-testid="dashboard-header">
        <div className="max-w-[1920px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
              <GitCompare className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                OptiCompare
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                NextBillion.ai Optimization Comparison
              </p>
            </div>
          </div>
          
          {bothHaveData && (
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-full">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-sm font-semibold text-emerald-700">
                Comparison Active
              </span>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6 max-w-[1920px] mx-auto">
        {/* Comparison Summary - Shows when both have data */}
        {bothHaveData && (
          <div 
            className="mb-6 comparison-section p-6 animate-fadeIn"
            data-testid="comparison-summary"
          >
            <div className="flex items-center gap-3 mb-5">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <h2 className="section-title text-lg">
                Quick Comparison
              </h2>
              <div className="flex items-center gap-2 ml-4">
                <span className="description-badge badge-blue">{labelA}</span>
                <span className="text-slate-400 text-sm">vs</span>
                <span className="description-badge badge-purple">{labelB}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: "Distance", aVal: dataA.total_distance, bVal: dataB.total_distance, unit: "m", lowerBetter: true },
                { label: "Duration", aVal: dataA.total_duration, bVal: dataB.total_duration, unit: "s", lowerBetter: true },
                { label: "Vehicles", aVal: dataA.total_vehicles, bVal: dataB.total_vehicles, unit: "", lowerBetter: true },
                { label: "Cost", aVal: dataA.total_cost, bVal: dataB.total_cost, unit: "", lowerBetter: true },
                { label: "Utilization", aVal: dataA.utilization_percent, bVal: dataB.utilization_percent, unit: "%", lowerBetter: false, isPercent: true },
                { label: "Cost/kg", aVal: dataA.cost_per_kg, bVal: dataB.cost_per_kg, unit: "", lowerBetter: true, isDecimal: true },
              ].map((item) => {
                const indicator = getComparisonIndicator(item.aVal, item.bVal, item.lowerBetter);
                return (
                  <div key={item.label} className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                    <div className="text-xs text-slate-500 font-medium mb-3">
                      {item.label}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-semibold font-mono">
                        <span className="text-blue-600">
                          {item.isDecimal 
                            ? (item.aVal?.toFixed(2) || "0.00")
                            : (item.aVal?.toLocaleString() || 0)}
                        </span>
                        <span className="text-slate-300 mx-2">vs</span>
                        <span className="text-purple-600">
                          {item.isDecimal 
                            ? (item.bVal?.toFixed(2) || "0.00")
                            : (item.bVal?.toLocaleString() || 0)}
                        </span>
                        {item.unit && <span className="text-slate-400 ml-1 text-xs">{item.unit}</span>}
                      </div>
                      {indicator && (
                        <div className={`flex items-center gap-1 ${indicator.color}`}>
                          <indicator.icon className="w-3.5 h-3.5" />
                          <span className="text-xs font-semibold">{indicator.text}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Partitions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <PartitionContainer
            partitionId="A"
            data={dataA}
            setData={setDataA}
            otherData={dataB}
            primaryColor="blue"
            description={descriptionA}
            setDescription={setDescriptionA}
          />
          <PartitionContainer
            partitionId="B"
            data={dataB}
            setData={setDataB}
            otherData={dataA}
            primaryColor="purple"
            description={descriptionB}
            setDescription={setDescriptionB}
          />
        </div>

        {/* Comparison Charts - Shows when both have data */}
        {bothHaveData && (
          <ComparisonCharts 
            dataA={dataA} 
            dataB={dataB} 
            labelA={labelA}
            labelB={labelB}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/50 py-5 px-6">
        <div className="max-w-[1920px] mx-auto flex items-center justify-between">
          <p className="text-sm text-slate-500">
            NextBillion.ai Optimization Comparison Tool
          </p>
          <p className="text-sm text-slate-400">
            Built with <span className="font-semibold text-slate-600">OptiCompare</span>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default ComparisonDashboard;
