import React from "react";
import { 
  ChevronLeft,
  ChevronRight,
  Filter,
  Check,
  Info
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;

  // Filter checklists props
  selectedPipelineTypes: string[];
  setSelectedPipelineTypes: React.Dispatch<React.SetStateAction<string[]>>;
  selectedOperators: string[];
  setSelectedOperators: React.Dispatch<React.SetStateAction<string[]>>;
  selectedRefineriesList: string[];
  setSelectedRefineriesList: React.Dispatch<React.SetStateAction<string[]>>;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  isOpen, 
  setIsOpen,
  selectedPipelineTypes,
  setSelectedPipelineTypes,
  selectedOperators,
  setSelectedOperators,
  selectedRefineriesList,
  setSelectedRefineriesList
}) => {

  const toggleFilter = (list: string[], setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    if (list.includes(item)) {
      setter(list.filter(x => x !== item));
    } else {
      setter([...list, item]);
    }
  };

  const pipelines = [
    { label: "Natural Gas", color: "bg-blue-500 text-blue-500" },
    { label: "Crude Oil", color: "bg-red-500 text-red-500" },
    { label: "Petroleum Products", color: "bg-orange-500 text-orange-500" },
    { label: "LPG", color: "bg-green-500 text-green-500" }
  ];

  const companies = [
    "IndianOil", "GAIL", "BPCL", "HPCL", "Reliance", "Nayara", "ONGC", "CPCL", "MRPL"
  ];

  const refineries = [
    "Panipat", "Paradip", "Mathura", "Gujarat", "Kochi", "Chennai", "Mumbai", "Haldia",
    "Digboi", "Numaligarh", "Jamnagar", "Vadinar", "Visakhapatnam", "Barauni", "Bongaigaon", "Mangalore"
  ];

  return (
    <div 
      className={`h-full bg-industrial-panel border-r border-industrial-border transition-all duration-300 flex flex-col z-20 shrink-0 ${
        isOpen ? "w-64" : "w-16"
      }`}
    >
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-industrial-border">
        {isOpen && (
          <div className="flex items-center space-x-2">
            <div className="h-7 w-7 rounded bg-gradient-to-br from-industrial-accent to-blue-600 flex items-center justify-center font-black text-black text-xs tracking-wider shadow-lg shadow-industrial-accent/20">
              🇮🇳
            </div>
            <span className="font-extrabold text-xs tracking-wider text-industrial-text">
              IOGP EXPLORER
            </span>
          </div>
        )}
        <button 
          onClick={() => setIsOpen(!isOpen)} 
          className="p-1 rounded hover:bg-industrial-bg text-industrial-muted hover:text-industrial-text transition-colors"
        >
          {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        </button>
      </div>

      {/* Main Tabs Navigation */}
      <nav className="px-2 py-3 border-b border-industrial-border shrink-0 space-y-1">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`w-full flex items-center px-3 py-2 rounded text-xxs font-bold uppercase tracking-wider transition-colors ${
            activeTab === "dashboard" || activeTab.endsWith("-details")
              ? "bg-industrial-accent text-black font-black" 
              : "text-industrial-muted hover:bg-industrial-bg hover:text-industrial-text"
          }`}
        >
          🗺️ {isOpen && <span className="ml-3">Interactive Map</span>}
        </button>
        
        <button
          onClick={() => setActiveTab("operators")}
          className={`w-full flex items-center px-3 py-2 rounded text-xxs font-bold uppercase tracking-wider transition-colors ${
            activeTab === "operators"
              ? "bg-industrial-accent text-black font-black" 
              : "text-industrial-muted hover:bg-industrial-bg hover:text-industrial-text"
          }`}
        >
          🏢 {isOpen && <span className="ml-3">Company Explorer</span>}
        </button>

        <button
          onClick={() => setActiveTab("about")}
          className={`w-full flex items-center px-3 py-2 rounded text-xxs font-bold uppercase tracking-wider transition-colors ${
            activeTab === "about"
              ? "bg-industrial-accent text-black font-black" 
              : "text-industrial-muted hover:bg-industrial-bg hover:text-industrial-text"
          }`}
        >
          ℹ️ {isOpen && <span className="ml-3">About Platform</span>}
        </button>
      </nav>

      {/* Checklists - Show only when map or details is active */}
      {isOpen && (activeTab === "dashboard" || activeTab.endsWith("-details")) && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xxs border-b border-industrial-border">
          {/* Header */}
          <div className="flex items-center space-x-1.5 border-b border-industrial-border pb-1.5">
            <Filter size={11} className="text-industrial-accent" />
            <span className="font-extrabold text-[10px] text-industrial-text tracking-wider uppercase">Sidebar Filters</span>
          </div>

          {/* 1. PIPELINES */}
          <div className="space-y-1.5">
            <div className="text-[10px] text-industrial-text font-black tracking-wider uppercase">Pipelines</div>
            <div className="space-y-1">
              {pipelines.map(p => {
                const checked = selectedPipelineTypes.includes(p.label);
                return (
                  <button
                    key={p.label}
                    onClick={() => toggleFilter(selectedPipelineTypes, setSelectedPipelineTypes, p.label)}
                    className="w-full flex items-center space-x-2 text-left p-1 rounded hover:bg-industrial-bg transition-colors"
                  >
                    <span className={`h-3 w-3 rounded border border-industrial-border flex items-center justify-center ${
                      checked ? "bg-industrial-accent/20 border-industrial-accent" : "bg-industrial-bg"
                    }`}>
                      {checked && <Check size={8} className="text-industrial-accent" />}
                    </span>
                    <span className={`h-1.5 w-1.5 rounded-full ${p.color.split(" ")[0]}`}></span>
                    <span className="text-industrial-muted font-bold text-[10px]">{p.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. COMPANIES */}
          <div className="space-y-1.5 pt-2.5 border-t border-industrial-border">
            <div className="text-[10px] text-industrial-text font-black tracking-wider uppercase">Companies</div>
            <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
              {companies.map(c => {
                const checked = selectedOperators.includes(c);
                return (
                  <button
                    key={c}
                    onClick={() => toggleFilter(selectedOperators, setSelectedOperators, c)}
                    className="w-full flex items-center space-x-2 text-left p-1 rounded hover:bg-industrial-bg transition-colors"
                  >
                    <span className={`h-3 w-3 rounded border border-industrial-border flex items-center justify-center ${
                      checked ? "bg-industrial-accent/20 border-industrial-accent" : "bg-industrial-bg"
                    }`}>
                      {checked && <Check size={8} className="text-industrial-accent" />}
                    </span>
                    <span className="text-industrial-muted font-bold text-[10px]">{c}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. REFINERIES */}
          <div className="space-y-1.5 pt-2.5 border-t border-industrial-border">
            <div className="text-[10px] text-industrial-text font-black tracking-wider uppercase">Refineries</div>
            <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
              {refineries.map(r => {
                const checked = selectedRefineriesList.includes(r);
                return (
                  <button
                    key={r}
                    onClick={() => toggleFilter(selectedRefineriesList, setSelectedRefineriesList, r)}
                    className="w-full flex items-center space-x-2 text-left p-1 rounded hover:bg-industrial-bg transition-colors"
                  >
                    <span className={`h-3 w-3 rounded border border-industrial-border flex items-center justify-center ${
                      checked ? "bg-industrial-accent/20 border-industrial-accent" : "bg-industrial-bg"
                    }`}>
                      {checked && <Check size={8} className="text-industrial-accent" />}
                    </span>
                    <span className="text-industrial-muted font-bold text-[10px]">{r}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Footer Branding */}
      <div className="p-3 text-center border-t border-industrial-border bg-industrial-bg/20 text-[9px] text-industrial-muted mt-auto">
        {isOpen ? "India Pipeline Explorer v1.0" : "IOGPE"}
      </div>
    </div>
  );
};

export default Sidebar;
