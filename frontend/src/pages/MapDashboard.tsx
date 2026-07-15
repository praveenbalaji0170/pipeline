import React from "react";
import GISMap from "../components/GISMap";
import type { Pipeline, Refinery } from "../types";

interface MapDashboardProps {
  pipelines: Pipeline[];
  refineries: Refinery[];
  setSelectedAsset: (asset: any) => void;
  mapFocus: { center: [number, number]; zoom: number } | null;
  setMapFocus: (focus: null) => void;

  selectedPipelineTypes: string[];
  selectedOperators: string[];
  selectedRefineriesList: string[];
  onViewDetails: (type: "pipeline" | "refinery", data: any) => void;
}

const MapDashboard: React.FC<MapDashboardProps> = ({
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
  return (
    <div className="w-full h-full relative">
      <GISMap
        pipelines={pipelines}
        refineries={refineries}
        setSelectedAsset={setSelectedAsset}
        mapFocus={mapFocus}
        setMapFocus={setMapFocus}
        selectedPipelineTypes={selectedPipelineTypes}
        selectedOperators={selectedOperators}
        selectedRefineriesList={selectedRefineriesList}
        onViewDetails={onViewDetails}
      />
    </div>
  );
};

export default MapDashboard;
