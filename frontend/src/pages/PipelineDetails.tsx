import React from "react";
import { ArrowLeft, Compass, Landmark, ShieldCheck, MapPin, Calendar, Activity } from "lucide-react";
import { MapContainer, TileLayer, Polyline, ScaleControl } from "react-leaflet";
import type { Pipeline, Refinery } from "../types";

interface PipelineDetailsProps {
  pipeline: Pipeline;
  onBack: () => void;
  refineries: Refinery[];
  onSelectRefinery: (ref: Refinery) => void;
}

const PipelineDetails: React.FC<PipelineDetailsProps> = ({
  pipeline,
  onBack,
  refineries,
  onSelectRefinery
}) => {
  const path = pipeline.geometry.coordinates.map(c => [c[1], c[0]] as [number, number]);
  const midPoint = path[Math.floor(path.length / 2)] || [20.5937, 78.9629];

  // Find refineries that might be connected (listed in states or description)
  const connectedRefs = refineries.filter(r => 
    pipeline.description?.toLowerCase().includes(r.name.split(" ")[0].toLowerCase()) ||
    pipeline.name.toLowerCase().includes(r.name.split(" ")[0].toLowerCase()) ||
    pipeline.source?.toLowerCase().includes(r.name.split(" ")[0].toLowerCase()) ||
    pipeline.destination?.toLowerCase().includes(r.name.split(" ")[0].toLowerCase())
  );

  const getProductColor = (product: string) => {
    switch (product.toLowerCase()) {
      case "crude oil": return "text-red-500 bg-red-500/10 border-red-500/20";
      case "lpg": return "text-green-500 bg-green-500/10 border-green-500/20";
      case "petroleum products": return "text-orange-500 bg-orange-500/10 border-orange-500/20";
      case "natural gas":
      default:
        return "text-blue-500 bg-blue-500/10 border-blue-500/20";
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#0B0F19] overflow-y-auto animate-fade-in text-xs">
      {/* Top navbar bar */}
      <div className="h-14 border-b border-industrial-border bg-industrial-panel flex items-center px-6 shrink-0 space-x-4">
        <button 
          onClick={onBack}
          className="p-1 rounded hover:bg-industrial-bg text-industrial-muted hover:text-industrial-text transition-colors"
        >
          <ArrowLeft size={16} />
        </button>
        <span className="text-industrial-muted">/</span>
        <span className="font-extrabold text-xs tracking-wider uppercase text-industrial-text">Pipeline Details Explorer</span>
      </div>

      <div className="p-6 max-w-5xl mx-auto w-full space-y-6">
        {/* Pipeline Jumbotron */}
        <div className="bg-industrial-panel p-6 border border-industrial-border rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${getProductColor(pipeline.product)}`}>
                {pipeline.product}
              </span>
              <span className="text-xxs text-industrial-muted">ID: {pipeline.id.slice(0, 8)}</span>
            </div>
            <h1 className="text-xl font-black text-white mt-2">{pipeline.name}</h1>
            <p className="text-xxs text-industrial-muted mt-0.5 flex items-center">
              <Landmark size={12} className="mr-1 text-industrial-muted" /> Operated by {pipeline.operator?.name || "PSU Network"}
            </p>
          </div>
          <div className="bg-industrial-bg p-3 rounded-lg border border-industrial-border text-center min-w-[120px]">
            <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">Pipeline Length</div>
            <div className="text-lg font-black text-industrial-accent font-mono mt-0.5">{pipeline.length} km</div>
          </div>
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Schematic Mini Map */}
            <div className="bg-industrial-panel border border-industrial-border rounded-xl overflow-hidden h-72 relative shadow-inner">
              <MapContainer
                center={midPoint as [number, number]}
                zoom={6}
                style={{ width: "100%", height: "100%" }}
                zoomControl={true}
                attributionControl={false}
              >
                <TileLayer 
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" 
                  className="dark-leaflet-map"
                />
                <Polyline 
                  positions={path} 
                  pathOptions={{
                    color: pipeline.product.toLowerCase().includes("gas") ? "#3B82F6" : 
                           pipeline.product.toLowerCase().includes("crude") ? "#EF4444" : 
                           pipeline.product.toLowerCase().includes("lpg") ? "#22C55E" : "#F97316",
                    weight: 5,
                    opacity: 0.9
                  }}
                />
                <ScaleControl position="bottomleft" imperial={false} />
              </MapContainer>
              <div className="absolute top-3 right-3 bg-industrial-panel/85 backdrop-blur border border-industrial-border rounded px-2.5 py-1 text-xxs font-semibold z-[1000] text-industrial-text pointer-events-none uppercase">
                Schematic Route Grid
              </div>
            </div>

            {/* Technical Specifications */}
            <div className="bg-industrial-panel p-5 border border-industrial-border rounded-xl space-y-4">
              <h3 className="font-extrabold text-xs text-industrial-text uppercase flex items-center">
                <Activity size={14} className="mr-1.5 text-industrial-accent" /> Technical Specifications
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xxs">
                <div className="bg-industrial-bg/30 p-2.5 rounded border border-industrial-border">
                  <div className="text-industrial-muted font-semibold">DIAMETER</div>
                  <div className="font-bold text-industrial-text mt-0.5">{pipeline.diameter || "N/A"}</div>
                </div>
                <div className="bg-industrial-bg/30 p-2.5 rounded border border-industrial-border">
                  <div className="text-industrial-muted font-semibold">STATUS</div>
                  <div className="font-bold text-industrial-text mt-0.5 uppercase flex items-center space-x-1.5">
                    <span className="h-2 w-2 rounded-full bg-industrial-accent animate-pulse shrink-0"></span>
                    <span>{pipeline.status || "Operational"}</span>
                  </div>
                </div>
                <div className="bg-industrial-bg/30 p-2.5 rounded border border-industrial-border">
                  <div className="text-industrial-muted font-semibold">ESTABLISHED</div>
                  <div className="font-bold text-industrial-text mt-0.5">{pipeline.commission_year || "N/A"}</div>
                </div>
                <div className="bg-industrial-bg/30 p-2.5 rounded border border-industrial-border">
                  <div className="text-industrial-muted font-semibold">SOURCE POINT</div>
                  <div className="font-bold text-industrial-text mt-0.5">{pipeline.source || "N/A"}</div>
                </div>
                <div className="bg-industrial-bg/30 p-2.5 rounded border border-industrial-border">
                  <div className="text-industrial-muted font-semibold">DESTINATION POINT</div>
                  <div className="font-bold text-industrial-text mt-0.5">{pipeline.destination || "N/A"}</div>
                </div>
                <div className="bg-industrial-bg/30 p-2.5 rounded border border-industrial-border col-span-1">
                  <div className="text-industrial-muted font-semibold">TYPE CLASS</div>
                  <div className="font-bold text-industrial-text mt-0.5">Transmission Corridor</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar: Connected Nodes & Context */}
          <div className="space-y-6">
            {/* States Traversed */}
            <div className="bg-industrial-panel p-5 border border-industrial-border rounded-xl space-y-3">
              <h3 className="font-extrabold text-xs text-industrial-text uppercase flex items-center">
                <MapPin size={14} className="mr-1.5 text-industrial-accent" /> States Traversed
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {pipeline.states ? (
                  pipeline.states.split(",").map(state => (
                    <span key={state} className="px-2.5 py-1 bg-industrial-bg border border-industrial-border rounded text-xxs text-industrial-text font-medium">
                      {state.trim()}
                    </span>
                  ))
                ) : (
                  <span className="text-xxs text-industrial-muted">Not specified</span>
                )}
              </div>
            </div>

            {/* Connected Refineries */}
            <div className="bg-industrial-panel p-5 border border-industrial-border rounded-xl space-y-3">
              <h3 className="font-extrabold text-xs text-industrial-text uppercase flex items-center">
                🏭 Connected Refineries
              </h3>
              {connectedRefs.length > 0 ? (
                <div className="space-y-2">
                  {connectedRefs.map(ref => (
                    <button
                      key={ref.id}
                      onClick={() => onSelectRefinery(ref)}
                      className="w-full text-left p-2.5 bg-industrial-bg border border-industrial-border hover:border-industrial-accent/40 rounded transition-colors flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-industrial-text truncate max-w-[180px]">{ref.name}</div>
                        <div className="text-[10px] text-industrial-muted mt-0.5">{ref.location}</div>
                      </div>
                      <span className="text-[10px] text-industrial-accent font-bold font-mono shrink-0">{ref.capacity} MMTPA</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-xxs text-industrial-muted">No refineries linked directly to this pipeline in our MVP dataset.</div>
              )}
            </div>

            {/* Description */}
            <div className="bg-industrial-panel p-5 border border-industrial-border rounded-xl space-y-3">
              <h3 className="font-extrabold text-xs text-industrial-text uppercase">Detailed Context</h3>
              <p className="text-xxs text-industrial-muted leading-relaxed text-justify bg-industrial-bg/40 p-3 rounded border border-industrial-border">
                {pipeline.description || "Schematic record. Transports hydrocarbons through major cities and states to power fertilizer complexes, steel units, and distribution depots."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PipelineDetails;
