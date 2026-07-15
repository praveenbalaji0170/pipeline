import React, { useState } from "react";
import { Clock, Calendar, Bookmark, Landmark, ChevronRight } from "lucide-react";
import type { Pipeline, Refinery } from "../App";

interface TimelineEvent {
  year: number;
  title: string;
  category: "Pipeline" | "Refinery" | "Operator" | "Terminal";
  operator: string;
  details: string;
}

interface TimelineProps {
  pipelines: Pipeline[];
  refineries: Refinery[];
}

const TimelineView: React.FC<TimelineProps> = ({ pipelines, refineries }) => {
  const [activeYearIndex, setActiveYearIndex] = useState(0);

  // Core historical timeline events list
  const timelineEvents: TimelineEvent[] = [
    {
      year: 1954,
      title: "Mumbai Refinery Commissioning",
      category: "Refinery",
      operator: "HPCL",
      details: "Commissioned in Trombay, Mumbai by Esso Standard Eastern. Nationalized in 1974, it is one of India's earliest modern crude refining installations."
    },
    {
      year: 1965,
      title: "Koyali Refinery Startup",
      category: "Refinery",
      operator: "IOCL",
      details: "Inaugurated by Prime Minister Lal Bahadur Shastri in Gujarat. Built with Soviet collaboration to process Gujarat crude discoveries."
    },
    {
      year: 1966,
      title: "Kochi Refinery Inauguration",
      category: "Refinery",
      operator: "BPCL",
      details: "Opened by Prime Minister Indira Gandhi as Cochin Refineries Limited. Expanded over decades to become the largest PSU refinery in India."
    },
    {
      year: 1978,
      title: "Salaya-Mathura Crude Line",
      category: "Pipeline",
      operator: "IOCL",
      details: "SMPL pipeline commissioned. A landmark arterial system transporting crude imports from Vadinar offshore points to Mathura and Koyali refineries."
    },
    {
      year: 1982,
      title: "Mathura Refinery Opening",
      category: "Refinery",
      operator: "IOCL",
      details: "Established to feed northern India demand. It remains a key inland refiner processing multiple grades of domestic and imported crudes."
    },
    {
      year: 1987,
      title: "HVJ Gas Pipeline Infrastructure",
      category: "Pipeline",
      operator: "GAIL",
      details: "India's first cross-country gas pipeline. Running over 3,400 km, it connects western gas fields to northern fertilizer and power grids."
    },
    {
      year: 1998,
      title: "Mumbai-Manmad Product Pipeline",
      category: "Pipeline",
      operator: "BPCL",
      details: "Commissioned to transport white petroleum products from Mumbai refineries to Manmad, cutting reliance on rail/tanker networks."
    },
    {
      year: 2001,
      title: "Jamnagar-Loni LPG Line",
      category: "Pipeline",
      operator: "GAIL",
      details: "World's longest LPG pipeline at commission. Transports liquefied petroleum gas from Gujarat coast to bottling depots in NCR and UP."
    },
    {
      year: 2004,
      title: "Dahej LNG Terminal Port",
      category: "Terminal",
      operator: "Petronet LNG",
      details: "First LNG receiving port commissioned in Dahej, Gujarat. Pioneered bulk imports of liquefied natural gas to feed India's gas grid."
    },
    {
      year: 2013,
      title: "Dabhol-Bengaluru gas corridor",
      category: "Pipeline",
      operator: "GAIL",
      details: "Opened to connect the landlocked Bengaluru industrial grid to the Dabhol LNG import terminal in Maharashtra, driving South India natural gas adoption."
    },
    {
      year: 2016,
      title: "Paradip Refinery Dedicated",
      category: "Refinery",
      operator: "IOCL",
      details: "State-of-the-art 15 MMTPA coastal refinery dedicated to the nation by Prime Minister Narendra Modi, built to serve the eastern markets."
    }
  ].sort((a, b) => a.year - b.year);

  const activeEvent = timelineEvents[activeYearIndex];

  return (
    <div className="w-full h-full flex flex-col bg-[#0B0F19] overflow-hidden animate-fade-in">
      {/* Top Title Section */}
      <div className="h-14 border-b border-industrial-border bg-industrial-panel flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center space-x-2">
          <Clock size={16} className="text-industrial-accent" />
          <h2 className="font-extrabold text-sm tracking-wider uppercase text-industrial-text">Historical Infrastructure Timeline</h2>
        </div>
      </div>

      {/* Horizontal Interactive Timeline Slider */}
      <div className="bg-industrial-panel/50 border-b border-industrial-border py-6 px-8 overflow-x-auto shrink-0 relative flex items-center">
        {/* Timeline Path Line */}
        <div className="absolute top-[54%] left-10 right-10 h-0.5 bg-industrial-border -translate-y-1/2 z-0"></div>

        <div className="flex space-x-12 min-w-max mx-auto z-10 px-8">
          {timelineEvents.map((ev, idx) => {
            const isActive = idx === activeYearIndex;
            return (
              <button
                key={ev.year}
                onClick={() => setActiveYearIndex(idx)}
                className="flex flex-col items-center focus:outline-none group"
              >
                {/* Year tag */}
                <span className={`text-[10px] font-mono font-bold tracking-wider mb-2 transition-all ${
                  isActive ? "text-industrial-accent scale-110 font-black" : "text-industrial-muted group-hover:text-industrial-text"
                }`}>
                  {ev.year}
                </span>
                {/* Node circle */}
                <span className={`h-4 w-4 rounded-full border-2 transition-all flex items-center justify-center ${
                  isActive 
                    ? "bg-industrial-bg border-industrial-accent scale-125 ring-4 ring-industrial-accent/20" 
                    : "bg-industrial-border border-industrial-muted group-hover:border-industrial-text"
                }`}>
                  {isActive && <span className="h-1.5 w-1.5 rounded-full bg-industrial-accent"></span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Details Display (with activeEvent) */}
      <div className="flex-1 overflow-y-auto p-6 flex justify-center items-start">
        {activeEvent && (
          <div className="max-w-xl w-full bg-industrial-panel border border-industrial-border rounded-xl p-6 shadow-2xl space-y-6 relative overflow-hidden animate-slide-in">
            {/* Background design accents */}
            <div className="absolute -right-16 -top-16 text-[120px] font-black text-industrial-border/10 font-mono select-none pointer-events-none">
              {activeEvent.year}
            </div>

            {/* Header info */}
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <Calendar size={12} className="text-industrial-accent" />
                <span className="text-[10px] font-bold text-industrial-accent uppercase tracking-wider">
                  {activeEvent.category} Launch
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-white mt-1">
                {activeEvent.title}
              </h3>
            </div>

            {/* Description card */}
            <div className="space-y-1">
              <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">Event Details</div>
              <p className="text-xs text-industrial-text leading-relaxed text-justify bg-industrial-bg/50 p-4 rounded-lg border border-industrial-border">
                {activeEvent.details}
              </p>
            </div>

            {/* Key attributes row */}
            <div className="grid grid-cols-2 gap-3 text-xxs">
              <div className="bg-industrial-bg/30 p-2.5 rounded border border-industrial-border">
                <div className="text-industrial-muted font-semibold">LEAD OPERATOR</div>
                <div className="font-bold text-industrial-text mt-0.5 flex items-center">
                  <Landmark size={10} className="mr-1 text-industrial-muted" />
                  {activeEvent.operator}
                </div>
              </div>
              <div className="bg-industrial-bg/30 p-2.5 rounded border border-industrial-border">
                <div className="text-industrial-muted font-semibold">ERA</div>
                <div className="font-bold text-industrial-text mt-0.5">
                  {activeEvent.year < 1990 ? "Pre-liberalization Era" : "Modern Infrastructure Era"}
                </div>
              </div>
            </div>

            {/* Footer switcher controls */}
            <div className="flex justify-between items-center pt-2 border-t border-industrial-border/60">
              <button
                disabled={activeYearIndex === 0}
                onClick={() => setActiveYearIndex(prev => prev - 1)}
                className="px-3 py-1.5 bg-industrial-bg border border-industrial-border text-xxs rounded hover:bg-industrial-border disabled:opacity-30 disabled:pointer-events-none transition-colors font-semibold"
              >
                ◀ Previous
              </button>
              <span className="text-[10px] text-industrial-muted font-mono">
                {activeYearIndex + 1} / {timelineEvents.length}
              </span>
              <button
                disabled={activeYearIndex === timelineEvents.length - 1}
                onClick={() => setActiveYearIndex(prev => prev + 1)}
                className="px-3 py-1.5 bg-industrial-bg border border-industrial-border text-xxs rounded hover:bg-industrial-border disabled:opacity-30 disabled:pointer-events-none transition-colors font-semibold"
              >
                Next ▶
              </button>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default TimelineView;
