import React, { useRef } from "react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line 
} from "recharts";
import { Download, Printer, BarChart3, PieChartIcon, TrendingUp, Grid } from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import type { Pipeline, Refinery, Terminal } from "../App";

interface StatisticsProps {
  pipelines: Pipeline[];
  refineries: Refinery[];
  terminals: Terminal[];
}

const COLORS = ["#06B6D4", "#A78BFA", "#3B82F6", "#EC4899", "#10B981", "#F59E0B", "#EF4444"];

const Statistics: React.FC<StatisticsProps> = ({
  pipelines,
  refineries,
  terminals
}) => {
  const dashboardRef = useRef<HTMLDivElement>(null);

  // --- Compile Analytics Data ---
  
  // 1. Pipeline Length by Operator
  const getPipesByOperator = () => {
    const map = new Map<string, number>();
    pipelines.forEach(p => {
      const code = p.operator?.code || "Other";
      map.set(code, (map.get(code) || 0) + p.length);
    });
    return Array.from(map.entries()).map(([name, value]) => ({
      name,
      value: Math.round(value)
    })).sort((a, b) => b.value - a.value);
  };

  // 2. Product Share
  const getProductShare = () => {
    const map = new Map<string, number>();
    pipelines.forEach(p => {
      map.set(p.product, (map.get(p.product) || 0) + p.length);
    });
    return Array.from(map.entries()).map(([name, value]) => ({
      name,
      value: Math.round(value)
    }));
  };

  // 3. Refinery Capacities
  const getRefineriesByOperator = () => {
    const map = new Map<string, number>();
    refineries.forEach(r => {
      const code = r.operator?.code || "Other";
      map.set(code, (map.get(code) || 0) + r.capacity);
    });
    return Array.from(map.entries()).map(([name, value]) => ({
      name,
      value: Math.round(value * 10) / 10
    })).sort((a, b) => b.value - a.value);
  };

  // 4. Growth Timeline
  const getGrowthTimeline = () => {
    const timelineMap = new Map<number, { length: number; refinery: number }>();
    
    // Sort all pipelines and accumulate
    const pCommission = [...pipelines]
      .filter(p => p.commission_year)
      .sort((a, b) => (a.commission_year || 0) - (b.commission_year || 0));

    let cumLength = 0;
    pCommission.forEach(p => {
      const year = p.commission_year!;
      cumLength += p.length;
      timelineMap.set(year, { length: cumLength, refinery: 0 });
    });

    // Add refineries
    // Simple timeline hardcodes for demo / seeder years
    const refYears = [1965, 1966, 1974, 1982, 1999, 2000, 2010, 2016, 2017, 2021];
    const refCapacityAtYear = [1.0, 3.5, 13.0, 19.0, 25.0, 38.7, 52.4, 67.4, 82.9, 92.4];
    
    refYears.forEach((yr, idx) => {
      const existing = timelineMap.get(yr) || { length: 0, refinery: 0 };
      timelineMap.set(yr, {
        length: existing.length,
        refinery: refCapacityAtYear[idx]
      });
    });

    // Sort entries by year
    const sortedYears = Array.from(timelineMap.keys()).sort((a, b) => a - b);
    let lastLen = 0;
    let lastRef = 0;
    
    return sortedYears.map(yr => {
      const data = timelineMap.get(yr)!;
      if (data.length > 0) lastLen = data.length;
      if (data.refinery > 0) lastRef = data.refinery;
      
      return {
        year: yr,
        "Pipeline Length (km)": Math.round(lastLen),
        "Refinery Capacity (MMTPA)": Math.round(lastRef)
      };
    }).filter(d => d.year >= 1978); // Filter starting from modern era
  };

  const pipesByOp = getPipesByOperator();
  const prodShare = getProductShare();
  const refByOp = getRefineriesByOperator();
  const growthData = getGrowthTimeline();

  // Summary Metrics
  const totalLength = pipelines.reduce((sum, p) => sum + p.length, 0);
  const totalRefineryCap = refineries.reduce((sum, r) => sum + r.capacity, 0);
  const totalLngCap = terminals.filter(t => t.type === "LNG Terminal").reduce((sum, t) => sum + (t.capacity || 0), 0);

  // --- Export Functions ---

  const exportPNG = async () => {
    if (!dashboardRef.current) return;
    const canvas = await html2canvas(dashboardRef.current, {
      backgroundColor: "#0B0F19",
      scale: 2
    });
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "ogis_analytics_dashboard.png";
    link.click();
  };

  const exportPDF = async () => {
    if (!dashboardRef.current) return;
    const canvas = await html2canvas(dashboardRef.current, {
      backgroundColor: "#0B0F19",
      scale: 1.5
    });
    const imgData = canvas.toDataURL("image/png");
    
    // Create PDF landscape
    const pdf = new jsPDF("l", "px", [canvas.width, canvas.height]);
    pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
    pdf.save("ogis_analytics_report.pdf");
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#0B0F19] overflow-hidden animate-fade-in">
      {/* Top Controls Bar */}
      <div className="h-14 border-b border-industrial-border bg-industrial-panel flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center space-x-2">
          <BarChart3 size={16} className="text-industrial-accent" />
          <h2 className="font-extrabold text-sm tracking-wider uppercase text-industrial-text">Analytics & Charts</h2>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={exportPNG}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded bg-industrial-bg border border-industrial-border hover:bg-industrial-border text-xxs font-semibold text-industrial-text transition-colors"
          >
            <Download size={12} />
            <span>Export PNG</span>
          </button>
          <button
            onClick={exportPDF}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded bg-industrial-accent text-black hover:bg-industrial-accent/90 text-xxs font-bold transition-colors"
          >
            <Printer size={12} />
            <span>Generate PDF</span>
          </button>
        </div>
      </div>

      {/* Main Dashboard Panel */}
      <div className="flex-1 overflow-y-auto p-6" ref={dashboardRef}>
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Dashboard Title & Meta */}
          <div>
            <h1 className="text-xl font-extrabold text-white">India Oil & Gas Infrastructure Analytics Report</h1>
            <p className="text-xs text-industrial-muted mt-0.5">Real-time database aggregated metrics of pipeline channels, refinery hubs, and terminal loading volumes.</p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-industrial-panel p-4 border border-industrial-border rounded-xl">
              <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">Active Pipeline Grid</div>
              <div className="text-2xl font-black text-industrial-gas mt-1">{totalLength.toLocaleString()} km</div>
              <div className="text-xxs text-industrial-muted mt-0.5">Aggregated pipeline routes across states</div>
            </div>
            <div className="bg-industrial-panel p-4 border border-industrial-border rounded-xl">
              <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">Crude Refining Capacity</div>
              <div className="text-2xl font-black text-industrial-oil mt-1">{totalRefineryCap.toFixed(1)} MMTPA</div>
              <div className="text-xxs text-industrial-muted mt-0.5">Annual processing limit of public sector plants</div>
            </div>
            <div className="bg-industrial-panel p-4 border border-industrial-border rounded-xl">
              <div className="text-[10px] text-industrial-muted font-bold tracking-wider uppercase">LNG Import Terminals</div>
              <div className="text-2xl font-black text-industrial-accent mt-1">{totalLngCap.toFixed(1)} MMTPA</div>
              <div className="text-xxs text-industrial-muted mt-0.5">Re-gasification potential at port entries</div>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Operator distribution chart */}
            <div className="bg-industrial-panel p-4 border border-industrial-border rounded-xl space-y-3">
              <h3 className="font-extrabold text-xs text-industrial-text uppercase flex items-center">
                <Grid size={12} className="mr-1.5 text-industrial-accent" /> Pipeline Length by Operator (km)
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pipesByOp} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#25314C" />
                    <XAxis dataKey="name" stroke="#64748B" fontSize={10} />
                    <YAxis stroke="#64748B" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: "#161D30", borderColor: "#25314C", color: "#E2E8F0" }} />
                    <Bar dataKey="value" fill="#06B6D4" radius={[4, 4, 0, 0]}>
                      {pipesByOp.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pipeline Products share */}
            <div className="bg-industrial-panel p-4 border border-industrial-border rounded-xl space-y-3">
              <h3 className="font-extrabold text-xs text-industrial-text uppercase flex items-center">
                <PieChartIcon size={12} className="mr-1.5 text-industrial-accent" /> Pipeline Product Mix Distribution
              </h3>
              <div className="h-64 flex flex-col md:flex-row items-center justify-between">
                <div className="w-full md:w-1/2 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={prodShare}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {prodShare.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "#161D30", borderColor: "#25314C", color: "#E2E8F0" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-full md:w-1/2 space-y-1.5 pl-4">
                  {prodShare.map((entry, index) => (
                    <div key={entry.name} className="flex items-center text-xs">
                      <span className="h-2.5 w-2.5 rounded shrink-0 mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                      <span className="text-industrial-muted truncate max-w-[120px]">{entry.name}</span>
                      <span className="ml-auto font-mono font-bold text-industrial-text">{entry.value.toLocaleString()} km</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Refinery capacity chart */}
            <div className="bg-industrial-panel p-4 border border-industrial-border rounded-xl space-y-3">
              <h3 className="font-extrabold text-xs text-industrial-text uppercase flex items-center">
                <BarChart3 size={12} className="mr-1.5 text-industrial-accent" /> Refinery Capacity by Operator (MMTPA)
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={refByOp} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#25314C" />
                    <XAxis dataKey="name" stroke="#64748B" fontSize={10} />
                    <YAxis stroke="#64748B" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: "#161D30", borderColor: "#25314C", color: "#E2E8F0" }} />
                    <Bar dataKey="value" fill="#A78BFA" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Grid Growth timeline */}
            <div className="bg-industrial-panel p-4 border border-industrial-border rounded-xl space-y-3">
              <h3 className="font-extrabold text-xs text-industrial-text uppercase flex items-center">
                <TrendingUp size={12} className="mr-1.5 text-industrial-accent" /> Infrastructure Growth Timeline
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={growthData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#25314C" />
                    <XAxis dataKey="year" stroke="#64748B" fontSize={10} />
                    <YAxis yAxisId="left" stroke="#64748B" fontSize={10} />
                    <YAxis yAxisId="right" orientation="right" stroke="#64748B" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: "#161D30", borderColor: "#25314C", color: "#E2E8F0" }} />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Line yAxisId="left" type="monotone" dataKey="Pipeline Length (km)" stroke="#06B6D4" activeDot={{ r: 8 }} />
                    <Line yAxisId="right" type="monotone" dataKey="Refinery Capacity (MMTPA)" stroke="#10B981" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
