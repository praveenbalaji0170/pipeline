import React, { useState, useEffect, useRef } from "react";
import { Search, History, Loader2, MapPin } from "lucide-react";
import { API_URL } from "../App";

interface NavbarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  onSelectFeature: (feature: any) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({
  sidebarOpen,
  setSidebarOpen,
  onSelectFeature,
  activeTab,
  setActiveTab
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [recentSearches, setRecentSearches] = useState<any[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>("All"); // All, Pipeline, Refinery
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load recent searches from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem("recent_searches");
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Handle outside click to close dropdown
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Fetch suggestions
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data);
        } else {
          setSuggestions([]);
        }
      } catch (err) {
        console.error("Search API error", err);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleSelect = (item: any) => {
    // Add to recents
    const filtered = recentSearches.filter(r => r.id !== item.id);
    const updated = [item, ...filtered].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem("recent_searches", JSON.stringify(updated));

    setShowDropdown(false);
    setSearchQuery("");
    onSelectFeature(item);
  };

  const handleClearRecents = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentSearches([]);
    localStorage.removeItem("recent_searches");
  };

  // Filter suggestions
  const filteredSuggestions = suggestions.filter(item => {
    if (activeFilter === "All") return true;
    if (activeFilter === "Pipeline" && item.type === "Pipeline") return true;
    if (activeFilter === "Refinery" && item.type === "Refinery") return true;
    return false;
  });

  return (
    <header className="h-16 border-b border-industrial-border bg-industrial-panel flex items-center justify-between px-6 z-10 shrink-0">
      {/* Title / Logo */}
      <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab("dashboard")}>
        <div className="h-8 w-8 rounded bg-gradient-to-br from-industrial-accent to-blue-600 flex items-center justify-center font-black text-black text-sm tracking-wider shadow-lg shadow-industrial-accent/20">
          🇮🇳
        </div>
        <div>
          <h1 className="text-sm font-black tracking-wider uppercase text-white hover:text-industrial-accent transition-colors">
            India Oil & Gas Pipeline Explorer
          </h1>
          <p className="text-[10px] text-industrial-muted font-bold -mt-0.5 tracking-widest uppercase">Education & Research GIS</p>
        </div>
      </div>

      {/* Global Search Bar */}
      <div className="relative w-64 md:w-96" ref={dropdownRef}>
        <div className="relative">
          <input
            type="text"
            placeholder="Search pipelines, refineries, operators..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            className="w-full h-10 pl-10 pr-4 rounded-lg bg-industrial-bg border border-industrial-border text-xs text-industrial-text placeholder-industrial-muted focus:outline-none focus:border-industrial-accent focus:ring-1 focus:ring-industrial-accent transition-all"
          />
          <div className="absolute left-3 top-3 text-industrial-muted">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
          </div>
        </div>

        {/* Suggestion Dropdown */}
        {showDropdown && (
          <div className="absolute right-0 mt-2 w-72 md:w-96 rounded-xl bg-industrial-panel border border-industrial-border shadow-2xl p-2.5 z-50 text-xxs max-h-[420px] overflow-y-auto animate-fade-in">
            {/* Filter Pills */}
            <div className="flex items-center space-x-1 border-b border-industrial-border pb-2 mb-2 px-1">
              <span className="text-industrial-muted font-bold mr-1.5 uppercase">Filter:</span>
              {["All", "Pipeline", "Refinery"].map(pill => (
                <button
                  key={pill}
                  onClick={() => setActiveFilter(pill)}
                  className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold transition-colors ${
                    activeFilter === pill 
                      ? "bg-industrial-accent/20 border-industrial-accent text-industrial-accent" 
                      : "bg-industrial-bg border-industrial-border text-industrial-muted hover:text-industrial-text"
                  }`}
                >
                  {pill}
                </button>
              ))}
            </div>

            {/* Suggestions list */}
            {searchQuery.trim().length >= 2 ? (
              filteredSuggestions.length > 0 ? (
                <div className="space-y-1">
                  <div className="text-[9px] font-extrabold text-industrial-accent px-2 py-0.5 tracking-wider uppercase">Matches</div>
                  {filteredSuggestions.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item)}
                      className="w-full flex items-center justify-between p-2 rounded hover:bg-industrial-bg text-left transition-colors"
                    >
                      <div>
                        <div className="font-bold text-industrial-text">{item.name}</div>
                        <div className="text-[10px] text-industrial-muted">{item.subtitle}</div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-industrial-accent/10 border border-industrial-accent/20 text-industrial-accent">
                        {item.type}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-industrial-muted text-xs">No matching infrastructure found.</div>
              )
            ) : (
              /* Recent Searches & Tips */
              <div>
                {recentSearches.length > 0 ? (
                  <div>
                    <div className="flex items-center justify-between px-2 py-1 mb-1">
                      <div className="text-[9px] font-bold text-industrial-muted tracking-wider uppercase flex items-center">
                        <History size={10} className="mr-1" /> Recent Searches
                      </div>
                      <button 
                        onClick={handleClearRecents}
                        className="text-[9px] text-industrial-danger hover:underline font-bold"
                      >
                        Clear
                      </button>
                    </div>
                    {recentSearches.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleSelect(item)}
                        className="w-full flex items-center justify-between p-2 rounded hover:bg-industrial-bg text-left transition-colors"
                      >
                        <div className="truncate pr-4">
                          <span className="font-bold text-industrial-text mr-2">{item.name}</span>
                          <span className="text-industrial-muted text-[10px]">{item.type}</span>
                        </div>
                        <MapPin size={12} className="text-industrial-muted shrink-0" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-industrial-muted">
                    Type 2+ characters to search India's pipelines and refineries.
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
