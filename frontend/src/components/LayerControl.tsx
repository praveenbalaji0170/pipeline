import React from "react";
import { Layers, Map, Eye, EyeOff } from "lucide-react";

interface LayerControlProps {
  activeLayers: Record<string, boolean>;
  setActiveLayers: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  basemap: string;
  setBasemap: (basemap: string) => void;
}

const LayerControl: React.FC<LayerControlProps> = ({
  activeLayers,
  setActiveLayers,
  basemap,
  setBasemap
}) => {
  const toggleLayer = (layerKey: string) => {
    setActiveLayers(prev => ({
      ...prev,
      [layerKey]: !prev[layerKey]
    }));
  };

  const layersList = [
    { key: "gasPipelines", label: "Natural Gas Pipelines", color: "bg-industrial-gas", type: "infra" },
    { key: "oilPipelines", label: "Crude Oil Pipelines", color: "bg-industrial-oil", type: "infra" },
    { key: "lpgPipelines", label: "LPG Pipelines", color: "bg-industrial-lpg", type: "infra" },
    { key: "refineries", label: "Refineries & Plants", color: "bg-industrial-accent", type: "infra" },
    { key: "lngTerminals", label: "LNG Import Terminals", color: "bg-teal-500", type: "infra" },
    { key: "compressors", label: "Compressor Stations", color: "bg-orange-500", type: "infra" },
    { key: "cgs", label: "City Gate Stations (CGS)", color: "bg-yellow-500", type: "infra" },
    { key: "valves", label: "Valve Stations (SV)", color: "bg-red-500", type: "infra" },
    
    { key: "stateBoundaries", label: "State Boundaries", color: "border-dotted border-gray-400 border", type: "base" },
    { key: "rivers", label: "Rivers & Water Bodies", color: "bg-blue-400", type: "base" },
    { key: "railways", label: "Railways Grid", color: "bg-gray-500", type: "base" },
    { key: "roads", label: "National Highways", color: "bg-yellow-800", type: "base" },
    { key: "terrain", label: "Topography & Terrain", color: "bg-stone-600", type: "base" },
    { key: "weather", label: "Live Wind/Weather Overlay", color: "bg-indigo-400", type: "base" }
  ];

  return (
    <div className="bg-industrial-panel/95 backdrop-blur border border-industrial-border rounded-xl p-4 shadow-2xl space-y-4 max-h-[500px] overflow-y-auto w-64">
      {/* Header */}
      <div className="flex items-center space-x-2 border-b border-industrial-border pb-2">
        <Layers size={16} className="text-industrial-accent" />
        <span className="font-extrabold text-xs tracking-wider uppercase text-industrial-text">Layer Controls</span>
      </div>

      {/* Basemaps */}
      <div className="space-y-2">
        <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase flex items-center">
          <Map size={11} className="mr-1" /> Basemap Selector
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-xxs">
          {[
            { id: "osm", label: "OpenStreetMap" },
            { id: "satellite", label: "Satellite (Future)" },
            { id: "dark", label: "Industrial Dark" },
            { id: "topo", label: "Terrain / Topo" }
          ].map(bm => (
            <button
              key={bm.id}
              onClick={() => setBasemap(bm.id)}
              className={`py-1.5 px-2 rounded border font-semibold transition-colors truncate ${
                basemap === bm.id
                  ? "bg-industrial-accent/20 border-industrial-accent text-industrial-accent"
                  : "bg-industrial-bg border-industrial-border text-industrial-muted hover:text-industrial-text"
              }`}
            >
              {bm.label}
            </button>
          ))}
        </div>
      </div>

      {/* Infrastructure Layers */}
      <div className="space-y-2">
        <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">Infrastructure GIS</div>
        <div className="space-y-1">
          {layersList.filter(l => l.type === "infra").map(layer => {
            const enabled = activeLayers[layer.key];
            return (
              <button
                key={layer.key}
                onClick={() => toggleLayer(layer.key)}
                className={`w-full flex items-center justify-between p-2 rounded border text-left transition-colors ${
                  enabled 
                    ? "bg-industrial-bg/50 border-industrial-border/80 text-industrial-text" 
                    : "bg-transparent border-transparent text-industrial-muted"
                }`}
              >
                <div className="flex items-center space-x-2 truncate">
                  <span className={`h-2.5 w-2.5 rounded shrink-0 ${layer.color}`}></span>
                  <span className="text-xxs font-medium truncate">{layer.label}</span>
                </div>
                <span>{enabled ? <Eye size={12} className="text-industrial-accent" /> : <EyeOff size={12} />}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Geospatial Layers */}
      <div className="space-y-2 pt-2 border-t border-industrial-border">
        <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">Geospatial Overlay</div>
        <div className="space-y-1">
          {layersList.filter(l => l.type === "base").map(layer => {
            const enabled = activeLayers[layer.key];
            return (
              <button
                key={layer.key}
                onClick={() => toggleLayer(layer.key)}
                className={`w-full flex items-center justify-between p-2 rounded border text-left transition-colors ${
                  enabled 
                    ? "bg-industrial-bg/50 border-industrial-border/80 text-industrial-text" 
                    : "bg-transparent border-transparent text-industrial-muted"
                }`}
              >
                <div className="flex items-center space-x-2 truncate">
                  <span className={`h-2.5 w-2.5 rounded shrink-0 ${layer.color}`}></span>
                  <span className="text-xxs font-medium truncate">{layer.label}</span>
                </div>
                <span>{enabled ? <Eye size={12} className="text-industrial-accent" /> : <EyeOff size={12} />}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LayerControl;
