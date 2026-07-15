import React, { useState } from "react";
import { PenTool, Trash2, Undo, Redo, Download, Save, RefreshCw, Ruler } from "lucide-react";
import { API_URL } from "../App";

interface DrawToolsProps {
  drawMode: "idle" | "pipeline" | "refinery" | "terminal" | "measure";
  setDrawMode: (mode: "idle" | "pipeline" | "refinery" | "terminal" | "measure") => void;
  drawnPoints: number[][];
  setDrawnPoints: React.Dispatch<React.SetStateAction<number[][]>>;
  history: number[][][];
  setHistory: React.Dispatch<React.SetStateAction<number[][][]>>;
  redoHistory: number[][][];
  setRedoHistory: React.Dispatch<React.SetStateAction<number[][][]>>;
  token: string | null;
  user: { username: string; role: string } | null;
  operators: any[];
  onSaveSuccess: () => void;
}

const DrawTools: React.FC<DrawToolsProps> = ({
  drawMode,
  setDrawMode,
  drawnPoints,
  setDrawnPoints,
  history,
  setHistory,
  redoHistory,
  setRedoHistory,
  token,
  user,
  operators,
  onSaveSuccess
}) => {
  const [saveName, setSaveName] = useState("");
  const [operatorId, setOperatorId] = useState("");
  const [productType, setProductType] = useState("Natural Gas");
  const [diameter, setDiameter] = useState("18 inches");
  const [isSaving, setIsSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const handleClear = () => {
    setDrawnPoints([]);
    setHistory([]);
    setRedoHistory([]);
    setSaveName("");
    setStatusMsg("");
  };

  const handleUndo = () => {
    if (drawnPoints.length === 0) return;
    const lastPoint = drawnPoints[drawnPoints.length - 1];
    setRedoHistory(prev => [[...lastPoint], ...prev]);
    const updated = drawnPoints.slice(0, -1);
    setDrawnPoints(updated);
    setHistory(prev => [...prev, updated]);
  };

  const handleRedo = () => {
    if (redoHistory.length === 0) return;
    const nextPoint = redoHistory[0];
    setRedoHistory(prev => prev.slice(1));
    const updated = [...drawnPoints, nextPoint];
    setDrawnPoints(updated);
    setHistory(prev => [...prev, updated]);
  };

  // Distance calculator using Haversine formula
  const getDistanceKm = () => {
    if (drawnPoints.length < 2) return 0;
    let dist = 0;
    const R = 6371; // Earth radius in km
    for (let i = 0; i < drawnPoints.length - 1; i++) {
      const lat1 = drawnPoints[i][1] * Math.PI / 180;
      const lat2 = drawnPoints[i+1][1] * Math.PI / 180;
      const dLat = (drawnPoints[i+1][1] - drawnPoints[i][1]) * Math.PI / 180;
      const dLng = (drawnPoints[i+1][0] - drawnPoints[i][0]) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(lat1) * Math.cos(lat2) *
                Math.sin(dLng/2) * Math.sin(dLng/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      dist += R * c;
    }
    return roundToTwo(dist);
  };

  // Simple bounding box area calculator (approximated for GIS display)
  const getAreaSqKm = () => {
    if (drawnPoints.length < 3) return 0;
    // shoelace formula for polygon area on coordinate projection (approximate)
    let area = 0;
    const R = 6371; // Earth radius
    // Convert to flat coords roughly (using center latitude scale)
    const midLat = (drawnPoints.reduce((acc, p) => acc + p[1], 0) / drawnPoints.length) * Math.PI / 180;
    const flatPoints = drawnPoints.map(p => {
      const x = p[0] * Math.PI / 180 * R * Math.cos(midLat);
      const y = p[1] * Math.PI / 180 * R;
      return [x, y];
    });

    const numPoints = flatPoints.length;
    let j = numPoints - 1;
    for (let i = 0; i < numPoints; i++) {
      area += (flatPoints[j][0] + flatPoints[i][0]) * (flatPoints[j][1] - flatPoints[i][1]);
      j = i;
    }
    return roundToTwo(Math.abs(area / 2));
  };

  const roundToTwo = (num: number) => {
    return Math.round((num + Number.EPSILON) * 100) / 100;
  };

  // Export drawn points as GeoJSON
  const handleExportGeoJSON = () => {
    if (drawnPoints.length === 0) return;
    
    let geom: any = {};
    if (drawMode === "pipeline" || drawMode === "measure") {
      geom = {
        type: "LineString",
        coordinates: drawnPoints
      };
    } else {
      geom = {
        type: "Point",
        coordinates: drawnPoints[0]
      };
    }

    const geojson = {
      type: "Feature",
      properties: {
        name: saveName || "Drawn GIS Infrastructure Asset",
        exported_at: new Date().toISOString(),
        product: productType,
        length_km: getDistanceKm()
      },
      geometry: geom
    };

    const blob = new Blob([JSON.stringify(geojson, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(saveName || "gis_feature").toLowerCase().replace(/\s+/g, "_")}.geojson`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Export drawn points as KML
  const handleExportKML = () => {
    if (drawnPoints.length === 0) return;
    const coordsStr = drawnPoints.map(p => `${p[0]},${p[1]},0`).join("\n");
    const kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${saveName || "Drawn GIS Feature"}</name>
    <Placemark>
      <name>${saveName || "Drawn Feature"}</name>
      <description>Created in India O&amp;G GIS Portal. Product: ${productType}</description>
      <LineString>
        <coordinates>
${coordsStr}
        </coordinates>
      </LineString>
    </Placemark>
  </Document>
</kml>`;

    const blob = new Blob([kml], { type: "application/vnd.google-earth.kml+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(saveName || "gis_feature").toLowerCase().replace(/\s+/g, "_")}.kml`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Save drawing into database
  const handleSaveToDB = async (e: React.FormEvent) => {
    e.preventDefault();
    if (drawnPoints.length === 0 || !saveName.trim() || !operatorId) {
      setStatusMsg("Fill Name, Operator and draw points first.");
      return;
    }
    
    setIsSaving(true);
    setStatusMsg("");

    try {
      if (drawMode === "pipeline") {
        const payload = {
          name: saveName,
          operator_id: operatorId,
          product: productType,
          length: getDistanceKm(),
          diameter: diameter,
          status: "Operational",
          geometry: {
            type: "LineString",
            coordinates: drawnPoints
          }
        };

        const res = await fetch(`${API_URL}/pipelines`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          setStatusMsg("Pipeline saved successfully to Portal Database!");
          handleClear();
          onSaveSuccess();
        } else {
          const errData = await res.json();
          setStatusMsg(`Failed to save: ${errData.detail || "API rejection"}`);
        }
      } else if (drawMode === "refinery") {
        const payload = {
          name: saveName,
          operator_id: operatorId,
          location: "Drawn Location",
          capacity: 10.0,
          products: "Petrol, Diesel, LPG",
          geometry: {
            type: "Point",
            coordinates: drawnPoints[0]
          }
        };
        const res = await fetch(`${API_URL}/refineries`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          setStatusMsg("Refinery saved successfully to Portal Database!");
          handleClear();
          onSaveSuccess();
        } else {
          const errData = await res.json();
          setStatusMsg(`Failed to save: ${errData.detail || "API rejection"}`);
        }
      } else {
        setStatusMsg("Saving only pipelines or refineries currently supported.");
      }
    } catch (err) {
      console.error(err);
      setStatusMsg("Error connecting to server to save GIS features.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-industrial-panel/95 backdrop-blur border border-industrial-border rounded-xl p-4 shadow-2xl space-y-4 w-64 max-h-[500px] overflow-y-auto">
      {/* Header */}
      <div className="flex items-center space-x-2 border-b border-industrial-border pb-2">
        <PenTool size={16} className="text-industrial-accent" />
        <span className="font-extrabold text-xs tracking-wider uppercase text-industrial-text">GIS Drafting Board</span>
      </div>

      {/* Modes Selection */}
      <div className="space-y-1.5">
        <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">DRAFTING MODE</div>
        <div className="grid grid-cols-2 gap-1 text-xxs">
          {[
            { id: "idle", label: "Inspect Mode" },
            { id: "pipeline", label: "Draw Pipeline" },
            { id: "refinery", label: "Refinery Node" },
            { id: "measure", label: "Measure Tool" }
          ].map(m => (
            <button
              key={m.id}
              onClick={() => {
                setDrawMode(m.id as any);
                setDrawnPoints([]);
              }}
              className={`py-1.5 px-2 rounded border font-semibold transition-colors ${
                drawMode === m.id
                  ? "bg-industrial-accent/20 border-industrial-accent text-industrial-accent"
                  : "bg-industrial-bg border-industrial-border text-industrial-muted hover:text-industrial-text"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Drawing Info */}
      {drawMode !== "idle" && (
        <div className="space-y-2 bg-industrial-bg/50 p-2.5 rounded border border-industrial-border text-xxs">
          <div className="flex items-center justify-between text-industrial-muted font-semibold">
            <span>Points Drafted:</span>
            <span className="text-industrial-text font-bold">{drawnPoints.length}</span>
          </div>

          {(drawMode === "pipeline" || drawMode === "measure") && (
            <div className="flex items-center justify-between text-industrial-muted font-semibold">
              <span>Segment Length:</span>
              <span className="text-industrial-accent font-bold font-mono">{getDistanceKm()} km</span>
            </div>
          )}

          {drawMode === "measure" && (
            <div className="flex items-center justify-between text-industrial-muted font-semibold">
              <span>Bounding Area:</span>
              <span className="text-industrial-gas font-bold font-mono">{getAreaSqKm()} km²</span>
            </div>
          )}

          {drawnPoints.length > 0 && (
            <div className="flex space-x-1.5 pt-1">
              <button 
                onClick={handleUndo} 
                className="flex-1 flex items-center justify-center py-1 rounded bg-industrial-bg border border-industrial-border hover:bg-industrial-border text-industrial-text"
                title="Undo point"
              >
                <Undo size={10} className="mr-1" /> Undo
              </button>
              <button 
                onClick={handleRedo}
                className="flex-1 flex items-center justify-center py-1 rounded bg-industrial-bg border border-industrial-border hover:bg-industrial-border text-industrial-text"
                title="Redo point"
              >
                <Redo size={10} className="mr-1" /> Redo
              </button>
              <button 
                onClick={handleClear}
                className="p-1 rounded bg-industrial-danger/10 border border-industrial-danger/30 hover:bg-industrial-danger/25 text-industrial-danger"
                title="Clear all"
              >
                <Trash2 size={10} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Export / Download Menu */}
      {drawnPoints.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">EXPORT SCHEMA</div>
          <div className="grid grid-cols-2 gap-1 text-xxs">
            <button 
              onClick={handleExportGeoJSON}
              className="flex items-center justify-center py-1.5 rounded bg-industrial-bg border border-industrial-border hover:bg-industrial-border text-industrial-text font-semibold"
            >
              <Download size={10} className="mr-1.5 text-industrial-muted" /> GeoJSON
            </button>
            <button 
              onClick={handleExportKML}
              className="flex items-center justify-center py-1.5 rounded bg-industrial-bg border border-industrial-border hover:bg-industrial-border text-industrial-text font-semibold"
            >
              <Download size={10} className="mr-1.5 text-industrial-muted" /> KML
            </button>
          </div>
        </div>
      )}

      {/* Save Draft in Database Panel (Auth editor/admin check) */}
      {drawnPoints.length > 0 && (drawMode === "pipeline" || drawMode === "refinery") && (
        <div className="border-t border-industrial-border pt-3 space-y-2">
          <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase flex items-center">
            <Save size={10} className="mr-1" /> Save To DB
          </div>
          
          {!token ? (
            <div className="p-2 bg-industrial-warn/10 border border-industrial-warn/30 text-industrial-warn rounded text-xxs flex items-start space-x-1">
              <ShieldAlert size={12} className="shrink-0 mt-0.5" />
              <span>Login to persist features in portal database.</span>
            </div>
          ) : (
            <form onSubmit={handleSaveToDB} className="space-y-2 text-xxs">
              <div className="space-y-0.5">
                <label className="text-industrial-muted font-semibold">Asset Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vadodara LPG Line"
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  className="w-full h-7 px-2 rounded bg-industrial-bg border border-industrial-border focus:outline-none focus:border-industrial-accent"
                />
              </div>

              <div className="space-y-0.5">
                <label className="text-industrial-muted font-semibold">Operator</label>
                <select
                  required
                  value={operatorId}
                  onChange={(e) => setOperatorId(e.target.value)}
                  className="w-full h-7 px-1.5 rounded bg-industrial-bg border border-industrial-border focus:outline-none"
                >
                  <option value="">Select Operator</option>
                  {operators.map(op => (
                    <option key={op.id} value={op.id}>{op.name}</option>
                  ))}
                </select>
              </div>

              {drawMode === "pipeline" && (
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="space-y-0.5">
                    <label className="text-industrial-muted font-semibold">Product</label>
                    <select
                      value={productType}
                      onChange={(e) => setProductType(e.target.value)}
                      className="w-full h-7 px-1 rounded bg-industrial-bg border border-industrial-border focus:outline-none"
                    >
                      <option>Natural Gas</option>
                      <option>Crude Oil</option>
                      <option>LPG</option>
                      <option>Petroleum Products</option>
                    </select>
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-industrial-muted font-semibold">Diameter</label>
                    <input
                      type="text"
                      placeholder="e.g. 24 in"
                      value={diameter}
                      onChange={(e) => setDiameter(e.target.value)}
                      className="w-full h-7 px-2 rounded bg-industrial-bg border border-industrial-border focus:outline-none focus:border-industrial-accent"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSaving}
                className="w-full flex items-center justify-center py-1.5 rounded bg-industrial-accent text-black font-bold hover:bg-industrial-accent/90 disabled:opacity-50 transition-all"
              >
                {isSaving ? <RefreshCw size={10} className="animate-spin mr-1" /> : <Save size={10} className="mr-1" />}
                Save Asset
              </button>

              {statusMsg && (
                <div className="p-2 rounded bg-industrial-bg border border-industrial-border text-xxs text-industrial-accent text-center mt-1">
                  {statusMsg}
                </div>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default DrawTools;
