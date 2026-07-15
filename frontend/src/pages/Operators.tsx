import React, { useState } from "react";
import { Landmark, Link, ArrowRight } from "lucide-react";
import type { Operator, Pipeline, Refinery } from "../App";

interface OperatorsProps {
  operators: Operator[];
  pipelines: Pipeline[];
  refineries: Refinery[];
}

const Operators: React.FC<OperatorsProps> = ({
  operators,
  pipelines,
  refineries
}) => {
  const [selectedOpId, setSelectedOpId] = useState<string | null>(operators[0]?.id || null);

  // Set the first operator if not set and operators loaded
  if (operators.length > 0 && selectedOpId === null) {
    setSelectedOpId(operators[0].id);
  }

  const activeOperator = operators.find(op => op.id === selectedOpId);

  // Computed metrics for active operator
  const getOperatorAssets = (opId: string) => {
    const opPipes = pipelines.filter(p => p.operator_id === opId);
    const opRefs = refineries.filter(r => r.operator_id === opId);
    
    const totalPipeLength = opPipes.reduce((acc, p) => acc + p.length, 0);
    const totalRefCapacity = opRefs.reduce((acc, r) => acc + r.capacity, 0);

    // Compute unique states covered
    const statesSet = new Set<string>();
    opPipes.forEach(p => {
      if (p.states) {
        p.states.split(",").forEach(s => statesSet.add(s.trim()));
      }
    });

    return {
      pipelines: opPipes,
      refineries: opRefs,
      pipeLength: totalPipeLength,
      refCapacity: totalRefCapacity,
      statesCovered: statesSet.size
    };
  };

  const assets = activeOperator ? getOperatorAssets(activeOperator.id) : null;

  return (
    <div className="w-full h-full flex flex-col md:flex-row bg-[#0B0F19] overflow-hidden animate-fade-in text-xs">
      {/* Left Sidebar List of Operators */}
      <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-industrial-border bg-industrial-panel flex flex-col shrink-0">
        <div className="p-4 border-b border-industrial-border">
          <div className="text-[10px] text-industrial-accent font-bold tracking-wider uppercase">SECTOR REGISTRY</div>
          <h2 className="text-base font-extrabold text-white mt-1">Infrastructure Operators</h2>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {operators.map((op) => {
            const isSelected = op.id === selectedOpId;
            const opAssets = getOperatorAssets(op.id);
            return (
              <button
                key={op.id}
                onClick={() => setSelectedOpId(op.id)}
                className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-all ${
                  isSelected 
                    ? "bg-industrial-bg border border-industrial-accent/40 shadow shadow-industrial-accent/5" 
                    : "bg-transparent hover:bg-industrial-bg/50 border border-transparent"
                }`}
              >
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="h-2 w-2 rounded-full bg-industrial-accent shrink-0"></span>
                    <span className="font-bold text-sm text-industrial-text">{op.code}</span>
                  </div>
                  <div className="text-xxs text-industrial-muted truncate max-w-[200px] mt-0.5">{op.name}</div>
                </div>
                <div className="text-right text-xxs font-mono text-industrial-muted">
                  <div>{opAssets.pipelines.length} Lines</div>
                  <div>{opAssets.pipeLength.toFixed(0)} km</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Content Profile Page */}
      <div className="flex-1 overflow-y-auto p-6 bg-industrial-bg relative">
        {activeOperator && assets ? (
          <div className="max-w-4xl space-y-6">
            {/* Operator Jumbotron */}
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-industrial-border pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] text-industrial-accent font-bold tracking-wider uppercase bg-industrial-accent/10 border border-industrial-accent/20 px-2 py-0.5 rounded">
                    Operating Corporate profile
                  </span>
                </div>
                <h1 className="text-xl font-black text-white mt-1.5">{activeOperator.name}</h1>
                <p className="text-[10px] text-industrial-muted mt-0.5">Asset Code identifier: <span className="font-mono text-industrial-text bg-industrial-panel px-1.5 py-0.5 border border-industrial-border rounded">{activeOperator.code}</span></p>
              </div>
              
              {activeOperator.website && (
                <a
                  href={activeOperator.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 md:mt-0 inline-flex items-center text-xxs text-industrial-accent hover:underline font-semibold bg-industrial-panel px-3 py-1.5 border border-industrial-border rounded-lg"
                >
                  <Link size={12} className="mr-1.5" /> Official Website <ArrowRight size={12} className="ml-1 shrink-0" />
                </a>
              )}
            </div>

            {/* Core Stats Indicators */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Total Refineries", val: assets.refineries.length, sub: "Operated nodes" },
                { label: "Total Pipelines", val: assets.pipelines.length, sub: "Operated network" },
                { label: "Pipeline Length", val: `${assets.pipeLength.toFixed(0)} km`, sub: "Operated length" },
                { label: "States Covered", val: assets.statesCovered, sub: "Traversed states" }
              ].map((card, i) => (
                <div key={i} className="bg-industrial-panel p-3.5 border border-industrial-border rounded-xl">
                  <div className="text-[10px] text-industrial-muted font-bold uppercase tracking-wider">{card.label}</div>
                  <div className="text-lg font-black text-industrial-text mt-1">{card.val}</div>
                  <div className="text-xxs text-industrial-muted mt-0.5">{card.sub}</div>
                </div>
              ))}
            </div>

            {/* Profile Overview */}
            <div className="space-y-2">
              <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">Overview</div>
              <p className="text-xxs text-industrial-muted leading-relaxed text-justify bg-industrial-panel p-4 rounded-xl border border-industrial-border">
                {activeOperator.overview || "No overview documentation has been entered yet. Standard educational and audit listings are ongoing."}
              </p>
            </div>

            {/* Pipeline list */}
            {assets.pipelines.length > 0 && (
              <div className="space-y-2">
                <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">Owned Pipelines</div>
                <div className="overflow-x-auto border border-industrial-border rounded-xl bg-industrial-panel">
                  <table className="w-full text-xxs text-left">
                    <thead className="bg-industrial-bg text-industrial-muted uppercase text-[9px] tracking-wider border-b border-industrial-border">
                      <tr>
                        <th className="p-3">Pipeline Name</th>
                        <th className="p-3">Product</th>
                        <th className="p-3 text-right">Length</th>
                        <th className="p-3">Diameter</th>
                        <th className="p-3">States Traversed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-industrial-border">
                      {assets.pipelines.map((pipe) => (
                        <tr key={pipe.id} className="hover:bg-industrial-bg/30">
                          <td className="p-3 font-bold text-industrial-text">{pipe.name}</td>
                          <td className="p-3 font-semibold text-industrial-accent">{pipe.product}</td>
                          <td className="p-3 text-right font-mono font-semibold text-industrial-text">{pipe.length} km</td>
                          <td className="p-3 text-industrial-muted font-mono">{pipe.diameter || "N/A"}</td>
                          <td className="p-3 text-industrial-muted truncate max-w-[200px]">{pipe.states || "N/A"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Refinery list */}
            {assets.refineries.length > 0 && (
              <div className="space-y-2">
                <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">Owned Refineries</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {assets.refineries.map((ref) => (
                    <div key={ref.id} className="bg-industrial-panel p-4 border border-industrial-border rounded-xl flex items-start space-x-3">
                      <div className="h-10 w-10 bg-industrial-accent/10 border border-industrial-accent/20 rounded flex items-center justify-center text-xl shrink-0">
                        🏭
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-sm text-industrial-text truncate">{ref.name}</h4>
                        <div className="text-xxs text-industrial-muted mt-0.5">Location: {ref.location}</div>
                        <div className="text-xxs text-industrial-accent font-bold mt-2 flex items-center">
                          Capacity: {ref.capacity} MMTPA
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center flex-col text-industrial-muted space-y-2">
            <div className="text-sm font-bold uppercase tracking-wider">Select an operator registry to view details</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Operators;
