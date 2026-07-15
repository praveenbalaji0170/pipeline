import React from "react";
import { Info, Compass, Landmark, ShieldCheck, Database, Layout } from "lucide-react";

const About: React.FC = () => {
  return (
    <div className="w-full h-full bg-[#0B0F19] text-xs overflow-y-auto animate-fade-in">
      {/* Top Header */}
      <div className="h-14 border-b border-industrial-border bg-industrial-panel flex items-center px-6 shrink-0">
        <span className="font-extrabold text-xs tracking-wider uppercase text-industrial-text">About OGIS Platform</span>
      </div>

      <div className="p-8 max-w-4xl mx-auto space-y-8">
        {/* Title Header */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-black text-white uppercase tracking-wider">India Oil & Gas Pipeline Explorer</h1>
          <p className="text-[11px] text-industrial-accent font-bold tracking-widest uppercase">Educational & Research GIS Portal</p>
        </div>

        {/* Project Vision */}
        <div className="bg-industrial-panel p-6 border border-industrial-border rounded-xl space-y-3">
          <h2 className="text-xs font-black text-white uppercase flex items-center">
            <Compass size={14} className="mr-1.5 text-industrial-accent" /> Project Vision & Scope
          </h2>
          <p className="text-industrial-muted leading-relaxed text-justify">
            Develop a modern web application that enables users to explore India's major oil and gas infrastructure through an interactive map. 
            The platform is intended for education, research, and public information, allowing users to discover pipelines, refineries, operators, and products through a simple visual interface. 
            The application prioritizes ease of use, fast navigation, and clear information presentation.
          </p>
          <div className="p-3 bg-industrial-bg/40 border border-industrial-border rounded text-[10px] text-industrial-accent italic">
            🛡️ Notice: This platform utilizes publicly available research papers and administrative records. No sensitive operational telemetry or classified commercial pipeline metrics are exposed.
          </div>
        </div>

        {/* Core Architecture */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Tech Stack */}
          <div className="bg-industrial-panel p-6 border border-industrial-border rounded-xl space-y-4">
            <h2 className="text-xs font-black text-white uppercase flex items-center">
              <Database size={14} className="mr-1.5 text-industrial-accent" /> System Technology Stack
            </h2>
            <div className="space-y-3 font-semibold">
              <div className="flex justify-between items-center border-b border-industrial-border/40 pb-1.5">
                <span className="text-industrial-muted uppercase text-[10px]">Frontend Core</span>
                <span className="text-industrial-text">React + TypeScript</span>
              </div>
              <div className="flex justify-between items-center border-b border-industrial-border/40 pb-1.5">
                <span className="text-industrial-muted uppercase text-[10px]">GIS Map Canvas</span>
                <span className="text-industrial-text">Leaflet.js + OpenStreetMap</span>
              </div>
              <div className="flex justify-between items-center border-b border-industrial-border/40 pb-1.5">
                <span className="text-industrial-muted uppercase text-[10px]">Backend Server</span>
                <span className="text-industrial-text">FastAPI REST Framework</span>
              </div>
              <div className="flex justify-between items-center border-b border-industrial-border/40 pb-1.5">
                <span className="text-industrial-muted uppercase text-[10px]">Spatial Database</span>
                <span className="text-industrial-text">SQLite / PostgreSQL + PostGIS</span>
              </div>
              <div className="flex justify-between items-center pb-1">
                <span className="text-industrial-muted uppercase text-[10px]">Data Standards</span>
                <span className="text-industrial-text">GeoJSON Vectors Format</span>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="bg-industrial-panel p-6 border border-industrial-border rounded-xl space-y-4">
            <h2 className="text-xs font-black text-white uppercase flex items-center">
              <Layout size={14} className="mr-1.5 text-industrial-accent" /> Platform Features
            </h2>
            <div className="space-y-2.5 text-industrial-muted">
              <div className="flex items-start">
                <span className="text-industrial-accent mr-2">✓</span>
                <span>**Interactive India Map**: Instant zoom/pan, route highlight, and details popups.</span>
              </div>
              <div className="flex items-start">
                <span className="text-industrial-accent mr-2">✓</span>
                <span>**Checklist Sidebar Filters**: Live toggles for pipeline products, company ownership, and specific refinery nodes.</span>
              </div>
              <div className="flex items-start">
                <span className="text-industrial-accent mr-2">✓</span>
                <span>**Company Profiles**: Detail indexes of owned pipelines, refineries, and operated metrics.</span>
              </div>
              <div className="flex items-start">
                <span className="text-industrial-accent mr-2">✓</span>
                <span>**Instant Autocomplete**: Real-time cross-asset search indexing suggestions.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Data Ownership */}
        <div className="bg-industrial-panel p-6 border border-industrial-border rounded-xl space-y-3 text-center">
          <Landmark className="mx-auto text-industrial-accent" size={24} />
          <h3 className="font-extrabold text-xs text-white uppercase">India Hydrocarbon Sector</h3>
          <p className="text-industrial-muted leading-relaxed max-w-xl mx-auto">
            This explorer registers assets operated by major Indian corporations including **IndianOil (IOCL), GAIL (India), Bharat Petroleum (BPCL), Hindustan Petroleum (HPCL), Reliance Industries (RIL), Nayara Energy, ONGC**, and **CPCL**.
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;
