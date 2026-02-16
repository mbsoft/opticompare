import { useState } from "react";
import { GitCompare, TrendingUp, TrendingDown, Minus } from "lucide-react";
import PartitionContainer from "@/components/PartitionContainer";
import ComparisonCharts from "@/components/ComparisonCharts";

const ComparisonDashboard = () => {
  const [dataA, setDataA] = useState(null);
  const [dataB, setDataB] = useState(null);

  const getComparisonIndicator = (valueA, valueB, lowerIsBetter = true) => {
    if (!valueA || !valueB) return null;
    
    const diff = valueA - valueB;
    const percentDiff = valueB !== 0 ? ((diff / valueB) * 100).toFixed(1) : 0;
    
    if (Math.abs(diff) < 0.01) {
      return { icon: Minus, color: "text-zinc-500", text: "Equal" };
    }
    
    if (lowerIsBetter) {
      if (diff < 0) {
        return { icon: TrendingDown, color: "text-emerald-500", text: `${Math.abs(percentDiff)}% better` };
      }
      return { icon: TrendingUp, color: "text-red-500", text: `${Math.abs(percentDiff)}% worse` };
    } else {
      if (diff > 0) {
        return { icon: TrendingUp, color: "text-emerald-500", text: `${Math.abs(percentDiff)}% better` };
      }
      return { icon: TrendingDown, color: "text-red-500", text: `${Math.abs(percentDiff)}% worse` };
    }
  };

  const bothHaveData = dataA && dataB;

  return (
    <div className="min-h-screen bg-[#050505] grid-pattern" data-testid="comparison-dashboard">
      {/* Header */}
      <header className="glass-header sticky top-0 z-50 px-6 py-4" data-testid="dashboard-header">
        <div className="max-w-[1920px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center">
              <GitCompare className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight uppercase text-white">
                OptiCompare
              </h1>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">
                NextBillion.ai Optimization Comparison
              </p>
            </div>
          </div>
          
          {bothHaveData && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-mono text-emerald-500 uppercase tracking-wider">
                Comparison Active
              </span>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4 md:p-6 max-w-[1920px] mx-auto">
        {/* Comparison Summary - Shows when both have data */}
        {bothHaveData && (
          <div 
            className="mb-6 p-4 bg-[#0A0A0A] border border-[#27272A] rounded-lg"
            data-testid="comparison-summary"
          >
            <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-4">
              Quick Comparison Summary
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Distance", aVal: dataA.total_distance, bVal: dataB.total_distance, unit: "m", lowerBetter: true },
                { label: "Duration", aVal: dataA.total_duration, bVal: dataB.total_duration, unit: "s", lowerBetter: true },
                { label: "Vehicles", aVal: dataA.total_vehicles, bVal: dataB.total_vehicles, unit: "", lowerBetter: true },
                { label: "Jobs", aVal: dataA.total_jobs, bVal: dataB.total_jobs, unit: "", lowerBetter: false },
              ].map((item) => {
                const indicator = getComparisonIndicator(item.aVal, item.bVal, item.lowerBetter);
                return (
                  <div key={item.label} className="p-3 bg-[#121212] border border-[#27272A] rounded">
                    <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-2">
                      {item.label}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-mono">
                        <span className="text-blue-400">{item.aVal?.toLocaleString() || 0}</span>
                        <span className="text-zinc-600 mx-2">vs</span>
                        <span className="text-purple-400">{item.bVal?.toLocaleString() || 0}</span>
                        {item.unit && <span className="text-zinc-600 ml-1">{item.unit}</span>}
                      </div>
                      {indicator && (
                        <div className={`flex items-center gap-1 ${indicator.color}`}>
                          <indicator.icon className="w-3 h-3" />
                          <span className="text-[10px] font-mono">{indicator.text}</span>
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <PartitionContainer
            partitionId="A"
            data={dataA}
            setData={setDataA}
            otherData={dataB}
            primaryColor="blue"
          />
          <PartitionContainer
            partitionId="B"
            data={dataB}
            setData={setDataB}
            otherData={dataA}
            primaryColor="purple"
          />
        </div>

        {/* Comparison Charts - Shows when both have data */}
        {bothHaveData && (
          <ComparisonCharts dataA={dataA} dataB={dataB} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#27272A] py-4 px-6">
        <div className="max-w-[1920px] mx-auto flex items-center justify-between">
          <p className="text-[10px] text-zinc-600 font-mono uppercase tracking-widest">
            NextBillion.ai Optimization Comparison Tool
          </p>
          <p className="text-[10px] text-zinc-600 font-mono">
            Built with OptiCompare
          </p>
        </div>
      </footer>
    </div>
  );
};

export default ComparisonDashboard;
