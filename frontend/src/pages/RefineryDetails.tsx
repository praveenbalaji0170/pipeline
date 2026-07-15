import React from "react";
import { ArrowLeft, Compass, Landmark, MapPin, Calendar, Activity } from "lucide-react";
import { MapContainer, TileLayer, Marker, ScaleControl } from "react-leaflet";
import L from "leaflet";
import type { Pipeline, Refinery } from "../types";

// CSS Custom DIVIcon marker
const createRefIcon = (colorClass: string, symbol: string) => {
  return L.divIcon({
    html: `<div class="h-6 w-6 rounded-full ${colorClass} border-2 border-industrial-bg flex items-center justify-center text-[10px] font-bold text-black shadow-lg shadow-black/40">
             <span>${symbol}</span>
           </div>`,
    className: "custom-leaflet-icon",
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

const refineryIcon = createRefIcon("bg-industrial-accent text-black", "🏭");

interface RefineryDetailsProps {
  refinery: Refinery;
  onBack: () => void;
  pipelines: Pipeline[];
  onSelectPipeline: (pipe: Pipeline) => void;
}

const RefineryDetails: React.FC<RefineryDetailsProps> = ({
  refinery,
  onBack,
  pipelines,
  onSelectPipeline
}) => {
  const coords = [refinery.geometry.coordinates[1], refinery.geometry.coordinates[0]] as [number, number];

  // Find pipelines connected to this refinery
  const connectedPipes = pipelines.filter(p => 
    p.source?.toLowerCase().includes(refinery.name.split(" ")[0].toLowerCase()) ||
    p.destination?.toLowerCase().includes(refinery.name.split(" ")[0].toLowerCase()) ||
    p.description?.toLowerCase().includes(refinery.name.split(" ")[0].toLowerCase()) ||
    p.name.toLowerCase().includes(refinery.name.split(" ")[0].toLowerCase())
  );

  return (
    <div className="w-full h-full flex flex-col bg-[#0B0F19] overflow-y-auto animate-fade-in text-xs">
      {/* Top Navbar */}
      <div className="h-14 border-b border-industrial-border bg-industrial-panel flex items-center px-6 shrink-0 space-x-4">
        <button 
          onClick={onBack}
          className="p-1 rounded hover:bg-industrial-bg text-industrial-muted hover:text-industrial-text transition-colors"
        >
          <ArrowLeft size={16} />
        </button>
        <span className="text-industrial-muted">/</span>
        <span className="font-extrabold text-xs tracking-wider uppercase text-industrial-text">Refinery Details Explorer</span>
      </div>

      <div className="p-6 max-w-5xl mx-auto w-full space-y-6">
        {/* Jumbotron */}
        <div className="bg-industrial-panel p-6 border border-industrial-border rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider text-industrial-accent bg-industrial-accent/10 border-industrial-accent/20">
                Refinery Node
              </span>
              <span className="text-xxs text-industrial-muted">State: {refinery.location}</span>
            </div>
            <h1 className="text-xl font-black text-white mt-2">{refinery.name}</h1>
            <p className="text-xxs text-industrial-muted mt-0.5 flex items-center">
              <Landmark size={12} className="mr-1 text-industrial-muted" /> Operated by {refinery.operator?.name || "PSU Network"}
            </p>
          </div>
          <div className="bg-industrial-bg p-3 rounded-lg border border-industrial-border text-center min-w-[120px]">
            <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">Annual Capacity</div>
            <div className="text-lg font-black text-industrial-accent font-mono mt-0.5">{refinery.capacity} MMTPA</div>
          </div>
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Refinery Map Point */}
            <div className="bg-industrial-panel border border-industrial-border rounded-xl overflow-hidden h-72 relative shadow-inner">
              <MapContainer
                center={coords}
                zoom={9}
                style={{ width: "100%", height: "100%" }}
                zoomControl={true}
                attributionControl={false}
              >
                <TileLayer 
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" 
                  className="dark-leaflet-map"
                />
                <Marker position={coords} icon={refineryIcon} />
                <ScaleControl position="bottomleft" imperial={false} />
              </MapContainer>
              <div className="absolute top-3 right-3 bg-industrial-panel/85 backdrop-blur border border-industrial-border rounded px-2.5 py-1 text-xxs font-semibold z-[1000] text-industrial-text pointer-events-none uppercase">
                Geospatial Refinery Node Location
              </div>
            </div>

            {/* Refinery Properties */}
            <div className="bg-industrial-panel p-5 border border-industrial-border rounded-xl space-y-4">
              <h3 className="font-extrabold text-xs text-industrial-text uppercase flex items-center">
                <Activity size={14} className="mr-1.5 text-industrial-accent" /> Operational Specifications
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xxs">
                <div className="bg-industrial-bg/30 p-2.5 rounded border border-industrial-border">
                  <div className="text-industrial-muted font-semibold">LOCATION (STATE)</div>
                  <div className="font-bold text-industrial-text mt-0.5">{refinery.location}</div>
                </div>
                <div className="bg-industrial-bg/30 p-2.5 rounded border border-industrial-border">
                  <div className="text-industrial-muted font-semibold">PROCESS CAPACITY</div>
                  <div className="font-bold text-industrial-text mt-0.5">{refinery.capacity} MMTPA</div>
                </div>
                <div className="bg-industrial-bg/30 p-2.5 rounded border border-industrial-border">
                  <div className="text-industrial-muted font-semibold">ESTIMATED STORAGE</div>
                  <div className="font-bold text-industrial-text mt-0.5">{refinery.storage_capacity ? `${refinery.storage_capacity.toLocaleString()} Thousand KL` : "N/A"}</div>
                </div>
                <div className="bg-industrial-bg/30 p-2.5 rounded border border-industrial-border col-span-2">
                  <div className="text-industrial-muted font-semibold">NEARBY INDUSTRIES / LINKED CUSTOMERS</div>
                  <div className="font-bold text-industrial-text mt-0.5 truncate">{refinery.nearby_industries || "Fertilizer, Petrochemicals and power complexes"}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            
            {/* Products output list */}
            {refinery.products && (
              <div className="bg-industrial-panel p-5 border border-industrial-border rounded-xl space-y-3">
                <h3 className="font-extrabold text-xs text-industrial-text uppercase">Refined Products Output</h3>
                <div className="flex flex-wrap gap-1.5">
                  {refinery.products.split(",").map(prod => (
                    <span key={prod} className="px-2.5 py-1 bg-industrial-bg border border-industrial-border rounded text-xxs text-industrial-text font-medium">
                      {prod.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Connecting Pipelines */}
            <div className="bg-industrial-panel p-5 border border-industrial-border rounded-xl space-y-3">
              <h3 className="font-extrabold text-xs text-industrial-text uppercase flex items-center">
                🔗 Connecting Pipelines
              </h3>
              {connectedPipes.length > 0 ? (
                <div className="space-y-2">
                  {connectedPipes.map(pipe => (
                    <button
                      key={pipe.id}
                      onClick={() => onSelectPipeline(pipe)}
                      className="w-full text-left p-2.5 bg-industrial-bg border border-industrial-border hover:border-industrial-accent/40 rounded transition-colors flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-industrial-text truncate max-w-[180px]">{pipe.name}</div>
                        <div className="text-[10px] text-industrial-muted mt-0.5">{pipe.product}</div>
                      </div>
                      <span className="text-[10px] text-industrial-accent font-bold font-mono shrink-0">{pipe.length} km</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-xxs text-industrial-muted">No pipelines connected in the MVP records.</div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default RefineryDetails;
