import React from "react";
import { X, Navigation, Calendar, Landmark, MapPin, ListFilter, Compass, Edit, ShieldAlert } from "lucide-react";
import type { Pipeline, Refinery, Terminal, CS, CGS } from "../App";

interface InfoPanelProps {
  selectedAsset: {
    type: "pipeline" | "refinery" | "terminal" | "compressor" | "cgs";
    data: any;
  };
  onClose: () => void;
  onLocate: (coords: number[]) => void;
  pipelines: Pipeline[];
  refineries: Refinery[];
  terminals: Terminal[];
  compressors: CS[];
  cgs: CGS[];
}

const InfoPanel: React.FC<InfoPanelProps> = ({
  selectedAsset,
  onClose,
  onLocate,
  pipelines,
  refineries,
  terminals,
  compressors,
  cgs
}) => {
  const { type, data } = selectedAsset;

  // Find related assets
  const getRelatedAssets = () => {
    if (type === "pipeline") {
      const p: Pipeline = data;
      const relatedCs = compressors.filter(c => c.pipeline_id === p.id);
      const relatedCgs = cgs.filter(c => c.connected_pipeline_id === p.id);
      return { cs: relatedCs, cgs: relatedCgs };
    }
    if (type === "refinery") {
      const r: Refinery = data;
      // Find pipelines that list this refinery as destination or source or are nearby
      const relatedPipes = pipelines.filter(p => 
        p.source?.toLowerCase().includes(r.name.toLowerCase()) ||
        p.destination?.toLowerCase().includes(r.name.toLowerCase()) ||
        p.description?.toLowerCase().includes(r.name.toLowerCase()) ||
        p.operator_id === r.operator_id
      );
      return { pipelines: relatedPipes };
    }
    return null;
  };

  const related = getRelatedAssets();

  // Helper to extract center coordinates
  const getCenterCoords = (): number[] => {
    if (data.geometry.type === "Point") {
      return data.geometry.coordinates;
    }
    if (data.geometry.type === "LineString") {
      // Return mid point coordinate
      const coords = data.geometry.coordinates;
      return coords[Math.floor(coords.length / 2)];
    }
    return [78.6569, 22.9734];
  };

  return (
    <div className="absolute right-4 top-20 bottom-4 w-96 bg-industrial-panel border border-industrial-border rounded-xl shadow-2xl z-20 flex flex-col overflow-hidden animate-slide-in">
      {/* Header Image or Solid Background */}
      <div className="relative h-44 bg-slate-800 shrink-0">
        {data.photo || (data.photos && data.photos.length > 0) ? (
          <img 
            src={data.photo || data.photos[0]} 
            alt={data.name} 
            className="w-full h-full object-cover opacity-80" 
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-industrial-border to-industrial-bg flex items-center justify-center">
            <Compass size={48} className="text-industrial-muted animate-pulse" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-industrial-panel via-transparent to-black/40"></div>
        <button 
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
        >
          <X size={16} />
        </button>
        <div className="absolute bottom-3 left-4 right-4">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
            type === "pipeline" ? "bg-industrial-gas/20 text-industrial-gas border border-industrial-gas/30" :
            type === "refinery" ? "bg-industrial-oil/20 text-industrial-oil border border-industrial-oil/30" :
            "bg-industrial-accent/20 text-industrial-accent border border-industrial-accent/30"
          }`}>
            {type}
          </span>
          <h2 className="text-base font-extrabold text-white mt-1.5 drop-shadow-md truncate">
            {data.name}
          </h2>
        </div>
      </div>

      {/* Asset Content Details */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        {/* Quick actions */}
        <div className="flex space-x-2">
          <button 
            onClick={() => onLocate(getCenterCoords())}
            className="flex-1 flex items-center justify-center py-2 px-3 rounded bg-industrial-accent text-black font-bold hover:bg-industrial-accent/90 transition-colors"
          >
            <Navigation size={12} className="mr-1.5" /> Locate on Map
          </button>
        </div>

        {/* Primary Meta Grid */}
        <div className="grid grid-cols-2 gap-2 bg-industrial-bg/50 p-2.5 rounded-lg border border-industrial-border">
          <div>
            <div className="text-[10px] text-industrial-muted font-semibold">OPERATOR</div>
            <div className="font-bold text-industrial-text truncate flex items-center mt-0.5">
              <Landmark size={12} className="mr-1 text-industrial-muted" />
              {data.operator?.name || data.operator?.code || "Public Record"}
            </div>
          </div>
          {type === "pipeline" && (
            <>
              <div>
                <div className="text-[10px] text-industrial-muted font-semibold">PRODUCT</div>
                <div className="font-bold text-industrial-text mt-0.5 capitalize">{data.product}</div>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-industrial-muted font-semibold">LENGTH</div>
                <div className="font-bold text-industrial-text mt-0.5">{data.length} km</div>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-industrial-muted font-semibold">DIAMETER</div>
                <div className="font-bold text-industrial-text mt-0.5">{data.diameter || "N/A"}</div>
              </div>
            </>
          )}
          {type === "refinery" && (
            <>
              <div>
                <div className="text-[10px] text-industrial-muted font-semibold">CAPACITY</div>
                <div className="font-bold text-industrial-accent mt-0.5">{data.capacity} MMTPA</div>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-industrial-muted font-semibold">LOCATION</div>
                <div className="font-bold text-industrial-text truncate mt-0.5 flex items-center">
                  <MapPin size={12} className="mr-1 text-industrial-muted" />
                  {data.location}
                </div>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-industrial-muted font-semibold">STORAGE</div>
                <div className="font-bold text-industrial-text mt-0.5">{data.storage_capacity ? `${data.storage_capacity} Thousand KL` : "N/A"}</div>
              </div>
            </>
          )}
          {type === "terminal" && (
            <>
              <div>
                <div className="text-[10px] text-industrial-muted font-semibold">TYPE</div>
                <div className="font-bold text-industrial-text mt-0.5">{data.type}</div>
              </div>
              <div className="mt-2">
                <div className="text-[10px] text-industrial-muted font-semibold">CAPACITY</div>
                <div className="font-bold text-industrial-accent mt-0.5">{data.capacity ? `${data.capacity} MMTPA` : "N/A"}</div>
              </div>
            </>
          )}
        </div>

        {/* Status Alert Banner */}
        <div className="flex items-center space-x-2 bg-industrial-accent/5 border border-industrial-accent/20 px-3 py-2 rounded">
          <span className="h-2 w-2 rounded-full bg-industrial-accent animate-pulse"></span>
          <span className="font-bold text-[10px] text-industrial-accent tracking-wider uppercase">STATUS: {data.status || "OPERATIONAL"}</span>
          {data.commission_year && (
            <span className="text-[10px] text-industrial-muted ml-auto flex items-center">
              <Calendar size={10} className="mr-1" /> Est: {data.commission_year}
            </span>
          )}
        </div>

        {/* Detailed Descriptions */}
        <div className="space-y-1.5">
          <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">Asset Overview</div>
          <p className="text-industrial-text leading-relaxed text-justify bg-industrial-bg/30 p-2.5 rounded border border-industrial-border">
            {data.description || "No official description published. Stored under educational and research license guidelines for security compliance."}
          </p>
        </div>

        {type === "pipeline" && (
          <div className="grid grid-cols-2 gap-2 text-xxs">
            <div className="bg-industrial-bg/40 p-2 rounded border border-industrial-border">
              <div className="text-industrial-muted font-semibold">SOURCE</div>
              <div className="font-bold text-industrial-text mt-0.5">{data.source || "N/A"}</div>
            </div>
            <div className="bg-industrial-bg/40 p-2 rounded border border-industrial-border">
              <div className="text-industrial-muted font-semibold">DESTINATION</div>
              <div className="font-bold text-industrial-text mt-0.5">{data.destination || "N/A"}</div>
            </div>
            <div className="col-span-2 bg-industrial-bg/40 p-2 rounded border border-industrial-border">
              <div className="text-industrial-muted font-semibold">STATES TRAVERSED</div>
              <div className="font-bold text-industrial-text mt-0.5">{data.states || "N/A"}</div>
            </div>
          </div>
        )}

        {type === "refinery" && data.products && (
          <div className="space-y-1">
            <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">Refined Products Output</div>
            <div className="flex flex-wrap gap-1">
              {data.products.split(",").map((prod: string) => (
                <span key={prod} className="px-2 py-0.5 bg-industrial-bg border border-industrial-border rounded-full text-xxs text-industrial-text font-medium">
                  {prod.trim()}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Refinery Timeline */}
        {type === "refinery" && data.timeline && data.timeline.length > 0 && (
          <div className="space-y-2">
            <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">Refinery History</div>
            <div className="relative border-l border-industrial-border ml-2 pl-3 space-y-3">
              {data.timeline.map((event: any, idx: number) => (
                <div key={idx} className="relative">
                  <span className="absolute -left-[16.5px] top-1 h-2 w-2 rounded-full bg-industrial-accent border border-industrial-panel"></span>
                  <div className="font-bold text-industrial-accent">{event.year}</div>
                  <div className="text-xxs text-industrial-muted mt-0.5">{event.event}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Connected / Related Assets Section */}
        {related && (
          <div className="space-y-2 pt-2 border-t border-industrial-border">
            <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase flex items-center">
              <ListFilter size={11} className="mr-1.5" /> Connected System Assets
            </div>

            {/* Pipeline Related */}
            {type === "pipeline" && (
              <div className="space-y-1">
                {related.cs && related.cs.length > 0 && (
                  <div>
                    <div className="text-xxs text-industrial-muted font-semibold mb-1">Compressor Stations:</div>
                    <div className="space-y-1">
                      {related.cs.map((c: any) => (
                        <div key={c.id} className="flex items-center justify-between bg-industrial-bg/40 px-2 py-1 rounded hover:bg-industrial-bg/80 transition-colors">
                          <span className="font-medium text-industrial-text">{c.name}</span>
                          <span className="text-xxs text-industrial-accent font-mono">{c.capacity || "CS Point"}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {related.cgs && related.cgs.length > 0 && (
                  <div className="mt-2">
                    <div className="text-xxs text-industrial-muted font-semibold mb-1">City Gate Stations:</div>
                    <div className="space-y-1">
                      {related.cgs.map((cg: any) => (
                        <div key={cg.id} className="flex items-center justify-between bg-industrial-bg/40 px-2 py-1 rounded">
                          <span className="font-medium text-industrial-text">{cg.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Refinery Related */}
            {type === "refinery" && related.pipelines && related.pipelines.length > 0 && (
              <div>
                <div className="text-xxs text-industrial-muted font-semibold mb-1">Connecting Pipelines:</div>
                <div className="space-y-1">
                  {related.pipelines.map((p: any) => (
                    <div key={p.id} className="flex items-center justify-between bg-industrial-bg/40 px-2 py-1 rounded hover:bg-industrial-bg/80 transition-colors cursor-pointer">
                      <span className="font-medium text-industrial-text truncate pr-2">{p.name}</span>
                      <span className="text-[9px] font-mono text-industrial-muted">{p.length}km</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Security / Reference Source */}
        {data.reference && (
          <div className="pt-2 border-t border-industrial-border text-xxs text-industrial-muted italic">
            Data Source: {data.reference}
          </div>
        )}
      </div>
    </div>
  );
};

export default InfoPanel;
