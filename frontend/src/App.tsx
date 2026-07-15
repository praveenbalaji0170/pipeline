import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import MapDashboard from "./pages/MapDashboard";
import Operators from "./pages/Operators";
import About from "./pages/About";
import PipelineDetails from "./pages/PipelineDetails";
import RefineryDetails from "./pages/RefineryDetails";

export const API_URL = "http://localhost:8000/api/v1";

export type { Operator, Pipeline, Refinery } from "./types";

function App() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  // MVP Sidebar Filters State
  const [selectedPipelineTypes, setSelectedPipelineTypes] = useState<string[]>([
    "Natural Gas", "Crude Oil", "Petroleum Products", "LPG"
  ]);
  const [selectedOperators, setSelectedOperators] = useState<string[]>([
    "IndianOil", "GAIL", "BPCL", "HPCL", "Reliance", "Nayara", "ONGC", "CPCL", "MRPL"
  ]);
  const [selectedRefineriesList, setSelectedRefineriesList] = useState<string[]>([
    "Panipat", "Paradip", "Mathura", "Gujarat", "Kochi", "Chennai", "Mumbai", "Haldia",
    "Digboi", "Numaligarh", "Jamnagar", "Vadinar", "Visakhapatnam", "Barauni", "Bongaigaon", "Mangalore"
  ]);

  // Global Data State
  const [operators, setOperators] = useState<Operator[]>([]);
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [refineries, setRefineries] = useState<Refinery[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Selection states (for detailed view)
  const [selectedAsset, setSelectedAsset] = useState<{
    type: "pipeline" | "refinery";
    data: any;
  } | null>(null);

  // Map center override for zoom-to action
  const [mapFocus, setMapFocus] = useState<{ center: [number, number]; zoom: number } | null>(null);

  // Load all asset data from streamlined API
  const fetchData = async () => {
    setLoading(true);
    try {
      const [opsRes, pipesRes, refsRes] = await Promise.all([
        fetch(`${API_URL}/companies`).then(r => r.json()),
        fetch(`${API_URL}/pipelines`).then(r => r.json()),
        fetch(`${API_URL}/refineries`).then(r => r.json())
      ]);

      setOperators(opsRes);
      setPipelines(pipesRes);
      setRefineries(refsRes);
    } catch (err) {
      console.warn("Could not load assets from API, falling back to mock data.", err);
      const mockOperators = [
        { id: "op-1", name: "GAIL (India) Limited", code: "GAIL", website: "https://gailonline.com", overview: "India's largest natural gas transmission company." },
        { id: "op-2", name: "Indian Oil Corporation Limited", code: "IndianOil", website: "https://iocl.com", overview: "India's flagship national oil company." },
        { id: "op-3", name: "Bharat Petroleum Corporation Limited", code: "BPCL", website: "https://bharatpetroleum.in" },
        { id: "op-4", name: "Hindustan Petroleum Corporation Limited", code: "HPCL", website: "https://hindustanpetroleum.com" },
        { id: "op-5", name: "Reliance Industries Limited", code: "Reliance", website: "https://www.ril.com" },
        { id: "op-6", name: "Nayara Energy", code: "Nayara", website: "https://www.nayaraenergy.com" },
        { id: "op-7", name: "Oil and Natural Gas Corporation", code: "ONGC", website: "https://ongcindia.com" }
      ];
      setOperators(mockOperators);

      const mockPipelines: Pipeline[] = [
        {
          id: "pipe-1",
          name: "HVJ (Hazira–Vijaipur–Jagdishpur)",
          operator_id: "op-1",
          operator: mockOperators[0],
          product: "Natural Gas",
          length: 4200,
          diameter: "36 inches",
          status: "Operational",
          commission_year: 1987,
          source: "Hazira",
          destination: "Jagdishpur",
          states: "Gujarat, MP, UP, Delhi",
          description: "India's first cross-country gas pipeline.",
          geometry: {
            type: "LineString",
            coordinates: [
              [72.64, 21.16],
              [73.18, 22.30],
              [77.25, 24.43],
              [81.63, 26.46],
              [77.20, 28.61]
            ]
          }
        }
      ];
      setPipelines(mockPipelines);

      const mockRefineries: Refinery[] = [
        {
          id: "ref-1",
          name: "Panipat Refinery",
          operator_id: "op-2",
          operator: mockOperators[1],
          location: "Haryana",
          capacity: 15.0,
          products: "Petrol, Diesel, LPG, Petrochemicals",
          storage_capacity: 675,
          nearby_industries: "Petrochemical hub, local CGD",
          geometry: { type: "Point", coordinates: [76.97, 29.39] }
        }
      ];
      setRefineries(mockRefineries);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Click on search suggestion zoom-to
  const handleSelectFeature = (feature: any) => {
    let lat: number | null = null;
    let lng: number | null = null;
    
    if (feature.type === "Pipeline") {
      const pipe = pipelines.find(p => p.id === feature.id);
      if (pipe && pipe.geometry.coordinates.length > 0) {
        [lng, lat] = pipe.geometry.coordinates[Math.floor(pipe.geometry.coordinates.length / 2)];
        setSelectedAsset({ type: "pipeline", data: pipe });
        setMapFocus({ center: [lat, lng], zoom: 7 });
        setActiveTab("dashboard");
      }
    } else if (feature.type === "Refinery") {
      const ref = refineries.find(r => r.id === feature.id);
      if (ref) {
        [lng, lat] = ref.geometry.coordinates;
        setSelectedAsset({ type: "refinery", data: ref });
        setMapFocus({ center: [lat, lng], zoom: 9 });
        setActiveTab("dashboard");
      }
    } else if (feature.type === "Operator") {
      setActiveTab("operators");
    }
  };

  return (
    <div className="flex h-screen w-screen bg-industrial-bg text-industrial-text overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen} 
        selectedPipelineTypes={selectedPipelineTypes}
        setSelectedPipelineTypes={setSelectedPipelineTypes}
        selectedOperators={selectedOperators}
        setSelectedOperators={setSelectedOperators}
        selectedRefineriesList={selectedRefineriesList}
        setSelectedRefineriesList={setSelectedRefineriesList}
      />

      {/* Main Container */}
      <div className="flex flex-col flex-1 h-full min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <Navbar 
          sidebarOpen={sidebarOpen} 
          setSidebarOpen={setSidebarOpen} 
          onSelectFeature={handleSelectFeature} 
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Tab Content Area */}
        <div className="flex-1 min-h-0 relative">
          {activeTab === "dashboard" && (
            <MapDashboard 
              pipelines={pipelines}
              refineries={refineries}
              setSelectedAsset={setSelectedAsset}
              mapFocus={mapFocus}
              setMapFocus={setMapFocus}
              selectedPipelineTypes={selectedPipelineTypes}
              selectedOperators={selectedOperators}
              selectedRefineriesList={selectedRefineriesList}
              onViewDetails={(type, data) => {
                setSelectedAsset({ type, data });
                setActiveTab(`${type}-details`);
              }}
            />
          )}

          {activeTab === "pipeline-details" && selectedAsset && (
            <PipelineDetails 
              pipeline={selectedAsset.data}
              refineries={refineries}
              onBack={() => setActiveTab("dashboard")}
              onSelectRefinery={(ref) => {
                setSelectedAsset({ type: "refinery", data: ref });
                setActiveTab("refinery-details");
              }}
            />
          )}

          {activeTab === "refinery-details" && selectedAsset && (
            <RefineryDetails 
              refinery={selectedAsset.data}
              pipelines={pipelines}
              onBack={() => setActiveTab("dashboard")}
              onSelectPipeline={(pipe) => {
                setSelectedAsset({ type: "pipeline", data: pipe });
                setActiveTab("pipeline-details");
              }}
            />
          )}

          {activeTab === "operators" && (
            <Operators 
              operators={operators} 
              pipelines={pipelines} 
              refineries={refineries} 
            />
          )}

          {activeTab === "about" && (
            <About />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
