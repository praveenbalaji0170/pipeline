import React, { useState, useEffect } from "react";
import { FileText, Search, Upload, Download, Loader2, AlertCircle, FileUp, Tag } from "lucide-react";
import { API_URL } from "../App";

interface Paper {
  id: string;
  title: string;
  category: string;
  authors?: string;
  publish_year?: number;
  tags?: string;
  pdf_path?: string;
  summary?: string;
  created_at: string;
}

interface ResearchProps {
  token: string | null;
  user: { username: string; role: string } | null;
}

const CATEGORIES = ["All", "Pipelines", "Refineries", "Natural Gas", "LNG", "Crude Oil", "Petroleum Products", "Standards"];

const Research: React.FC<ResearchProps> = ({ token, user }) => {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Form upload fields
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Pipelines");
  const [authors, setAuthors] = useState("");
  const [publishYear, setPublishYear] = useState(new Date().getFullYear());
  const [tags, setTags] = useState("");
  const [summary, setSummary] = useState("");
  const [file, setFile] = useState<File | null>(null);
  
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");

  const fetchPapers = async () => {
    setLoading(true);
    try {
      let url = `${API_URL}/research?category=${selectedCategory}`;
      if (searchQuery.trim()) {
        url += `&q=${encodeURIComponent(searchQuery)}`;
      }
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setPapers(data);
      }
    } catch (err) {
      console.error("Could not fetch research papers", err);
      // Mock fallback data for offline mode
      setPapers([
        {
          id: "paper-1",
          title: "Overview of India's Natural Gas Pipeline Grid and Energy Security",
          category: "Natural Gas",
          authors: "Dr. R. K. Sharma, IIT Delhi",
          publish_year: 2023,
          tags: "Natural Gas, GAIL, HVJ, Infrastructure",
          summary: "This paper reviews the historical development and spatial expansion of India's natural gas transmission grid, highlighting the role of the Hazira-Vijaipur-Jagdishpur pipeline as the backbone of industrial growth.",
          created_at: new Date().toISOString()
        },
        {
          id: "paper-2",
          title: "Strategic Petroleum Reserves: Securing India's Crude Oil Supply",
          category: "Crude Oil",
          authors: "A. K. Sen, Observer Research Foundation",
          publish_year: 2022,
          tags: "Crude Oil, Strategic Reserves, ISPRL, Vizag",
          summary: "An analysis of India's underground rock-cavern crude storage installations at Vizag, Mangalore, and Padur, evaluating their capacity to insulate the economy from global price shocks.",
          created_at: new Date().toISOString()
        },
        {
          id: "paper-3",
          title: "Standards for High-Pressure Hydrocarbon Transportation in India (OISD-141 / OISD-226)",
          category: "Standards",
          authors: "Oil Industry Safety Directorate",
          publish_year: 2021,
          tags: "Standards, Safety, Maintenance, Regulations",
          summary: "A comprehensive reference detailing safety distances, design factors, cathodic protection, and emergency shut-down valve intervals required for high-pressure gas pipelines.",
          created_at: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPapers();
  }, [selectedCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPapers();
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setUploadStatus("Please select a PDF file.");
      return;
    }
    
    setUploading(true);
    setUploadStatus("");

    const formData = new FormData();
    formData.append("title", title);
    formData.append("category", category);
    if (authors) formData.append("authors", authors);
    formData.append("publish_year", publishYear.toString());
    if (tags) formData.append("tags", tags);
    if (summary) formData.append("summary", summary);
    formData.append("file", file);

    try {
      const res = await fetch(`${API_URL}/research/upload`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData
      });

      if (res.ok) {
        setUploadStatus("Publication uploaded and seeded successfully!");
        setTitle("");
        setAuthors("");
        setTags("");
        setSummary("");
        setFile(null);
        setTimeout(() => {
          setShowUploadModal(false);
          setUploadStatus("");
          fetchPapers();
        }, 1500);
      } else {
        const data = await res.json();
        setUploadStatus(`Upload failed: ${data.detail || "API rejection"}`);
      }
    } catch (err) {
      console.error(err);
      setUploadStatus("Server connection failed during upload.");
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = (paperId: string) => {
    // Open in new tab which downloads the FileResponse from API
    window.open(`${API_URL}/research/download/${paperId}`, "_blank");
  };

  const canUpload = user && (user.role === "admin" || user.role === "editor");

  return (
    <div className="w-full h-full flex flex-col bg-[#0B0F19] overflow-hidden animate-fade-in">
      {/* Top Filter and Search Bar */}
      <div className="border-b border-industrial-border bg-industrial-panel px-6 py-4 shrink-0 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <FileText size={18} className="text-industrial-accent" />
            <h2 className="font-extrabold text-sm tracking-wider uppercase text-industrial-text">Research & Literature Library</h2>
          </div>

          <div className="flex items-center space-x-2 w-full md:w-auto">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 md:w-64">
              <input
                type="text"
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-4 rounded-lg bg-industrial-bg border border-industrial-border text-xs focus:outline-none focus:border-industrial-accent focus:ring-1 focus:ring-industrial-accent text-industrial-text"
              />
              <button type="submit" className="absolute left-3 top-2.5 text-industrial-muted hover:text-industrial-text">
                <Search size={14} />
              </button>
            </form>
            
            <button
              onClick={() => setShowUploadModal(true)}
              className="flex items-center space-x-1.5 h-9 px-3.5 rounded-lg bg-industrial-accent text-black font-bold hover:bg-industrial-accent/90 text-xs transition-colors shrink-0"
            >
              <Upload size={14} />
              <span>Upload PDF</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-xxs scrollbar-none">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full border transition-colors shrink-0 ${
                selectedCategory === cat
                  ? "bg-industrial-accent/15 border-industrial-accent text-industrial-accent font-bold"
                  : "bg-industrial-bg/50 border-industrial-border text-industrial-muted hover:text-industrial-text"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Library Grid */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-5xl mx-auto">
          {loading ? (
            <div className="h-44 flex items-center justify-center text-industrial-muted space-x-2">
              <Loader2 className="animate-spin text-industrial-accent" size={20} />
              <span className="text-xs">Querying database registry...</span>
            </div>
          ) : papers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {papers.map((paper) => (
                <div 
                  key={paper.id} 
                  className="bg-industrial-panel border border-industrial-border p-4 rounded-xl flex flex-col justify-between hover:border-industrial-border/80 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold text-industrial-accent uppercase tracking-wider bg-industrial-accent/10 border border-industrial-accent/25 px-2 py-0.5 rounded-full">
                        {paper.category}
                      </span>
                      {paper.publish_year && (
                        <span className="text-xxs text-industrial-muted font-semibold">Pub: {paper.publish_year}</span>
                      )}
                    </div>
                    
                    <h3 className="font-extrabold text-sm text-industrial-text leading-snug line-clamp-2">
                      {paper.title}
                    </h3>
                    
                    <div className="text-xxs text-industrial-muted">
                      Author: <span className="font-semibold text-slate-300">{paper.authors || "Public Directorate"}</span>
                    </div>

                    <p className="text-xxs text-industrial-muted line-clamp-3 bg-industrial-bg/30 p-2 rounded border border-industrial-border">
                      {paper.summary || "No summary text provided for this publication. Refer to download option for primary contents."}
                    </p>
                  </div>

                  {/* Footer actions & tags */}
                  <div className="mt-4 pt-3 border-t border-industrial-border/60 flex items-center justify-between">
                    {/* Tags list */}
                    <div className="flex items-center space-x-1 truncate max-w-[200px]">
                      <Tag size={10} className="text-industrial-muted shrink-0" />
                      <span className="text-[10px] text-industrial-muted truncate">
                        {paper.tags || "educational, reference"}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDownload(paper.id)}
                      className="flex items-center space-x-1 px-3 py-1 rounded bg-industrial-bg border border-industrial-border hover:bg-industrial-border text-xxs font-bold text-industrial-accent transition-colors"
                    >
                      <Download size={11} />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-44 flex flex-col items-center justify-center text-industrial-muted space-y-2">
              <FileText size={48} className="text-industrial-border" />
              <div className="text-xs">No publications match your filter.</div>
            </div>
          )}
        </div>
      </div>

      {/* Upload Modal Overlay */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-industrial-panel border border-industrial-border rounded-xl shadow-2xl overflow-hidden animate-scale-up">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-industrial-border flex items-center justify-between">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-industrial-text flex items-center">
                <FileUp size={16} className="mr-2 text-industrial-accent" /> Index Publication report
              </h3>
              <button 
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadStatus("");
                }} 
                className="text-industrial-muted hover:text-industrial-text"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 max-h-[500px] overflow-y-auto">
              {!canUpload ? (
                <div className="p-4 bg-industrial-warn/10 border border-industrial-warn/30 text-industrial-warn rounded-lg flex space-x-2 text-xs">
                  <AlertCircle className="shrink-0 mt-0.5" size={16} />
                  <div>
                    <div className="font-bold">Access Restrict Alert</div>
                    <div className="mt-1 leading-relaxed">
                      Only authenticated editors or administrators are authorized to upload documentations to the public library. Guest users can inspect and download all registered records freely.
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <label className="text-industrial-muted font-semibold">Document Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Standard Rules on Petroleum Transport Pipes"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full h-8 px-2.5 rounded bg-industrial-bg border border-industrial-border text-industrial-text focus:outline-none focus:border-industrial-accent"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-industrial-muted font-semibold">Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full h-8 px-2 rounded bg-industrial-bg border border-industrial-border text-industrial-text focus:outline-none"
                      >
                        {CATEGORIES.filter(c => c !== "All").map(c => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-industrial-muted font-semibold">Publish Year</label>
                      <input
                        type="number"
                        required
                        value={publishYear}
                        onChange={(e) => setPublishYear(parseInt(e.target.value))}
                        className="w-full h-8 px-2.5 rounded bg-industrial-bg border border-industrial-border text-industrial-text focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-industrial-muted font-semibold">Authors / Publisher</label>
                    <input
                      type="text"
                      placeholder="e.g. Oil Industry Safety Directorate (OISD)"
                      value={authors}
                      onChange={(e) => setAuthors(e.target.value)}
                      className="w-full h-8 px-2.5 rounded bg-industrial-bg border border-industrial-border text-industrial-text focus:outline-none focus:border-industrial-accent"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-industrial-muted font-semibold">Search Tags (comma-separated)</label>
                    <input
                      type="text"
                      placeholder="e.g. safety, oisd-141, guidelines"
                      value={tags}
                      onChange={(e) => setTags(e.target.value)}
                      className="w-full h-8 px-2.5 rounded bg-industrial-bg border border-industrial-border text-industrial-text focus:outline-none focus:border-industrial-accent"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-industrial-muted font-semibold">Executive Summary</label>
                    <textarea
                      placeholder="Briefly review the publication content..."
                      rows={3}
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      className="w-full p-2.5 rounded bg-industrial-bg border border-industrial-border text-industrial-text focus:outline-none focus:border-industrial-accent resize-none"
                    />
                  </div>

                  {/* File Upload Zone */}
                  <div className="space-y-1">
                    <label className="text-industrial-muted font-semibold">PDF File Selection</label>
                    <div className="border-2 border-dashed border-industrial-border hover:border-industrial-accent/50 transition-colors rounded-lg p-4 text-center cursor-pointer relative bg-industrial-bg/30">
                      <input
                        type="file"
                        accept="application/pdf"
                        required
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <FileText size={28} className="mx-auto text-industrial-muted mb-2" />
                      {file ? (
                        <div className="font-bold text-industrial-accent truncate text-xs">{file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</div>
                      ) : (
                        <div className="text-xxs text-industrial-muted">Drag & drop your publication PDF here or click to browse.</div>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={uploading}
                    className="w-full flex items-center justify-center h-9 rounded bg-industrial-accent text-black font-bold hover:bg-industrial-accent/90 disabled:opacity-50 transition-all text-xs"
                  >
                    {uploading ? (
                      <>
                        <Loader2 size={12} className="animate-spin mr-1.5" />
                        <span>Compiling document files...</span>
                      </>
                    ) : (
                      <>
                        <Upload size={12} className="mr-1.5" />
                        <span>Publish Document</span>
                      </>
                    )}
                  </button>

                  {uploadStatus && (
                    <div className="p-2.5 text-center bg-industrial-bg border border-industrial-border text-xxs font-semibold text-industrial-accent rounded">
                      {uploadStatus}
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Research;
