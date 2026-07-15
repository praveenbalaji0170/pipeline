import React, { useEffect } from "react";
import { 
  MapContainer, 
  TileLayer, 
  Polyline, 
  Marker, 
  Popup, 
  useMap 
} from "react-leaflet";
import L from "leaflet";
import type { Pipeline, Refinery } from "../types";

// Standard SVG DIVIcon marker for Refineries
const createRefIcon = (colorClass: string, symbol: string) => {
  return L.divIcon({
    html: `<div class="h-6 w-6 rounded-full ${colorClass} border-2 border-industrial-bg flex items-center justify-center text-[10px] font-bold text-black shadow-lg shadow-black/40">
             <span class="drop-shadow">${symbol}</span>
           </div>`,
    className: "custom-leaflet-icon",
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

const refineryIcon = createRefIcon("bg-industrial-accent text-black", "🏭");

// Component to handle map center updates (zooming and centering on selection)
const MapController: React.FC<{ 
  mapFocus: { center: [number, number]; zoom: number } | null;
  setMapFocus: (focus: null) => void;
}> = ({ mapFocus, setMapFocus }) => {
  const map = useMap();
  useEffect(() => {
    if (mapFocus) {
      map.setView(mapFocus.center, mapFocus.zoom, { animate: true, duration: 1.0 });
      setMapFocus(null);
    }
  }, [mapFocus, map]);
  return null;
};

interface GISMapProps {
  pipelines: Pipeline[];
  refineries: Refinery[];
  setSelectedAsset: (asset: any) => void;
  mapFocus: { center: [number, number]; zoom: number } | null;
  setMapFocus: (focus: null) => void;

  // Checklist filters & detail routes
  selectedPipelineTypes: string[];
  selectedOperators: string[];
  selectedRefineriesList: string[];
  onViewDetails: (type: "pipeline" | "refinery", data: any) => void;
}

const GISMap: React.FC<GISMapProps> = ({
  pipelines,
  refineries,
  setSelectedAsset,
  mapFocus,
  setMapFocus,
  selectedPipelineTypes,
  selectedOperators,
  selectedRefineriesList,
  onViewDetails
}) => {

  // Color mapping matching requirements: Blue=Gas, Red=Crude, Orange=Products, Green=LPG
  const getPipelineColor = (product: string) => {
    switch (product.toLowerCase()) {
      case "crude oil": return "#EF4444"; // Red
      case "lpg": return "#22C55E"; // Green
      case "petroleum products": return "#F97316"; // Orange
      case "natural gas":
      default:
        return "#3B82F6"; // Blue
    }
  };

  return (
    <div className="relative w-full h-full dark-leaflet-map border border-industrial-border rounded-xl overflow-hidden shadow-inner bg-[#0d111a]">
      <MapContainer
        center={[20.5937, 78.9629]}
        zoom={5}
        style={{ width: "100%", height: "100%" }}
        zoomControl={true}
        maxBounds={[[5, 60], [38, 100]]}
        minZoom={4}
      >
        {/* OpenStreetMap Base Layer */}
        <TileLayer 
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" 
          attribution="&copy; OpenStreetMap contributors" 
        />

        <MapController mapFocus={mapFocus} setMapFocus={setMapFocus} />

        {/* --- Render Pipelines --- */}
        {pipelines.map(pipe => {
          // 1. Pipeline Product filter
          if (!selectedPipelineTypes.includes(pipe.product)) return null;

          // 2. Company code filter
          const opCode = pipe.operator?.code || "Other";
          if (!selectedOperators.includes(opCode)) return null;

          const path = pipe.geometry.coordinates.map(c => [c[1], c[0]] as [number, number]);
          return (
            <Polyline
              key={pipe.id}
              positions={path}
              pathOptions={{
                color: getPipelineColor(pipe.product),
                weight: 4,
                opacity: 0.9
              }}
              eventHandlers={{
                click: () => {
                  setSelectedAsset({ type: "pipeline", data: pipe });
                }
              }}
            >
              <Popup>
                <div className="text-xxs font-sans p-1 space-y-1.5 min-w-[160px]">
                  <div className="font-extrabold text-industrial-text border-b border-industrial-border pb-1">{pipe.name}</div>
                  <div>
                    <span className="text-industrial-muted font-semibold">Operator:</span> <span className="font-bold text-industrial-text">{pipe.operator?.code}</span>
                  </div>
                  <div>
                    <span className="text-industrial-muted font-semibold">Product:</span> <span className="font-bold text-industrial-accent">{pipe.product}</span>
                  </div>
                  <div>
                    <span className="text-industrial-muted font-semibold">Length:</span> <span className="font-bold text-industrial-text">{pipe.length} km</span>
                  </div>
                  <div>
                    <span className="text-industrial-muted font-semibold">States:</span> <span className="font-semibold text-slate-300 truncate max-w-[120px] block">{pipe.states}</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onViewDetails("pipeline", pipe);
                    }}
                    className="w-full mt-2 py-1 px-2 text-center text-[10px] font-bold bg-industrial-accent text-black rounded hover:bg-industrial-accent/90 transition-colors"
                  >
                    Read More
                  </button>
                </div>
              </Popup>
            </Polyline>
          );
        })}

        {/* --- Render Refineries --- */}
        {refineries.map(ref => {
          // 1. Company filter
          const opCode = ref.operator?.code || "Other";
          if (!selectedOperators.includes(opCode)) return null;

          // 2. Individual Refinery name checklist filter
          // Find if this refinery's short name (e.g. Kochi, Haldia) is checked in selectedRefineriesList
          const refineryMatches = selectedRefineriesList.some(rName => 
            ref.name.toLowerCase().includes(rName.toLowerCase())
          );
          if (!refineryMatches) return null;

          const coords = [ref.geometry.coordinates[1], ref.geometry.coordinates[0]] as [number, number];
          return (
            <Marker
              key={ref.id}
              position={coords}
              icon={refineryIcon}
              eventHandlers={{
                click: () => {
                  setSelectedAsset({ type: "refinery", data: ref });
                }
              }}
            >
              <Popup>
                <div className="text-xxs font-sans p-1 space-y-1.5 min-w-[160px]">
                  <div className="font-extrabold text-industrial-text border-b border-industrial-border pb-1">{ref.name}</div>
                  <div>
                    <span className="text-industrial-muted font-semibold">Operator:</span> <span className="font-bold text-industrial-text">{ref.operator?.code}</span>
                  </div>
                  <div>
                    <span className="text-industrial-muted font-semibold">Capacity:</span> <span className="font-bold text-industrial-accent font-mono">{ref.capacity} MMTPA</span>
                  </div>
                  <div>
                    <span className="text-industrial-muted font-semibold">State:</span> <span className="font-bold text-industrial-text">{ref.location}</span>
                  </div>
                  <div>
                    <span className="text-industrial-muted font-semibold">Products:</span> <span className="font-semibold text-slate-300 block truncate max-w-[120px]">{ref.products}</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onViewDetails("refinery", ref);
                    }}
                    className="w-full mt-2 py-1 px-2 text-center text-[10px] font-bold bg-industrial-accent text-black rounded hover:bg-industrial-accent/90 transition-colors"
                  >
                    Read More
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default GISMap;
