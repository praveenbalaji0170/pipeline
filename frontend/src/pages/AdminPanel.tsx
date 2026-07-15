import React, { useState, useEffect } from "react";
import { 
  FolderLock, Users, ScrollText, Database, ShieldAlert, 
  Trash2, Upload, Download, Loader2, Save, RefreshCw, KeyRound 
} from "lucide-react";
import { API_URL } from "../App";
import type { Pipeline, Refinery, Operator, Terminal } from "../App";

interface AdminPanelProps {
  token: string | null;
  user: { username: string; role: string } | null;
  pipelines: Pipeline[];
  refineries: Refinery[];
  operators: Operator[];
  terminals: Terminal[];
  fetchData: () => void;
}

interface DBUser {
  id: string;
  username: string;
  role: string;
  created_at: string;
}

interface AuditLog {
  id: string;
  action: string;
  user?: string;
  timestamp: string;
  details?: string;
}

const AdminPanel: React.FC<AdminPanelProps> = ({
  token,
  user,
  pipelines,
  refineries,
  operators,
  terminals,
  fetchData
}) => {
  const [activeSubTab, setActiveSubTab] = useState<"users_logs" | "crud" | "backup">("users_logs");
  const [users, setUsers] = useState<DBUser[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);

  // CRUD active category
  const [crudCategory, setCrudCategory] = useState<"pipelines" | "refineries" | "operators" | "terminals">("pipelines");

  const loadUsersAndLogs = async () => {
    if (!token) return;
    setLoadingList(true);
    setStatusMsg("");
    try {
      const [usersRes, logsRes] = await Promise.all([
        fetch(`${API_URL}/admin/users`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch(`${API_URL}/admin/logs`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json())
      ]);
      
      if (Array.isArray(usersRes)) setUsers(usersRes);
      if (Array.isArray(logsRes)) setLogs(logsRes);
    } catch (err) {
      console.error(err);
      setStatusMsg("Failed to connect to admin API endpoints.");
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    if (activeSubTab === "users_logs") {
      loadUsersAndLogs();
    }
  }, [activeSubTab]);

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      const res = await fetch(`${API_URL}/admin/users/${userId}/role?role=${newRole}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setStatusMsg("User role updated successfully!");
        loadUsersAndLogs();
      } else {
        const d = await res.json();
        setStatusMsg(`Failed to update: ${d.detail || "API error"}`);
      }
    } catch (err) {
      setStatusMsg("Server error updating role.");
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await fetch(`${API_URL}/admin/users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setStatusMsg("User deleted.");
        loadUsersAndLogs();
      } else {
        const d = await res.json();
        setStatusMsg(`Failed: ${d.detail}`);
      }
    } catch (err) {
      setStatusMsg("Server error deleting user.");
    }
  };

  const handleDeleteAsset = async (id: string, category: string) => {
    if (!window.confirm(`Are you sure you want to delete this ${category}?`)) return;
    try {
      let endpoint = "";
      if (category === "pipelines") endpoint = `${API_URL}/pipelines/${id}`;
      else if (category === "refineries") endpoint = `${API_URL}/refineries/${id}`;
      else if (category === "operators") endpoint = `${API_URL}/operators/${id}`;
      else if (category === "terminals") endpoint = `${API_URL}/assets/terminals/${id}`;

      const res = await fetch(endpoint, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setStatusMsg("Asset deleted from database.");
        fetchData(); // reload global data
      } else {
        const d = await res.json();
        setStatusMsg(`Failed to delete: ${d.detail || "Forbidden"}`);
      }
    } catch (e) {
      setStatusMsg("Connection error during deletion.");
    }
  };

  // Export DB content as a download JSON file
  const handleExportDB = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/export`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const dump = await res.json();
        const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `ogis_database_backup_${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        setStatusMsg("Database backup generated successfully!");
      }
    } catch (err) {
      setStatusMsg("Export request failed.");
    }
  };

  // Import JSON backup data
  const handleImportDB = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importFile) return;
    if (!window.confirm("CRITICAL WARNING: This will drop all current GIS tables and restore from the backup JSON file. Proceed?")) return;
    
    setImporting(true);
    setStatusMsg("");

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const rawJson = event.target?.result as string;
        const parsed = JSON.parse(rawJson);

        const res = await fetch(`${API_URL}/admin/import`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(parsed)
        });

        if (res.ok) {
          setStatusMsg("Database restored successfully from backup!");
          setImportFile(null);
          fetchData();
        } else {
          const d = await res.json();
          setStatusMsg(`Restore failed: ${d.detail || "API rejected package"}`);
        }
      } catch (err) {
        setStatusMsg("Failed to parse backup JSON file format.");
      } finally {
        setImporting(false);
      }
    };
    reader.readAsText(importFile);
  };

  if (!token || (user && user.role !== "admin")) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-[#0B0F19] text-industrial-muted space-y-4">
        <ShieldAlert size={64} className="text-industrial-warn animate-bounce" />
        <h2 className="text-lg font-bold text-industrial-text">Admin Credentials Required</h2>
        <p className="text-xs max-w-sm text-center leading-relaxed">
          Access to this configuration zone is restricted to administrator accounts. Log in with admin rights in settings.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-[#0B0F19] overflow-hidden animate-fade-in text-xs">
      {/* Top navbar controls */}
      <div className="h-14 border-b border-industrial-border bg-industrial-panel flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center space-x-2">
          <FolderLock size={16} className="text-industrial-accent" />
          <h2 className="font-extrabold text-sm tracking-wider uppercase text-industrial-text">Admin Panel</h2>
        </div>

        {/* Sub-tabs selector */}
        <div className="flex space-x-1.5 text-xxs">
          {[
            { id: "users_logs", label: "Users & Logs", icon: Users },
            { id: "crud", label: "Infrastructure Catalog", icon: Trash2 },
            { id: "backup", label: "Backup & Restore", icon: Database }
          ].map(tab => {
            const Icon = tab.icon;
            const isSelected = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveSubTab(tab.id as any);
                  setStatusMsg("");
                }}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded border transition-colors ${
                  isSelected
                    ? "bg-industrial-accent/20 border-industrial-accent text-industrial-accent font-bold"
                    : "bg-industrial-bg border-industrial-border text-industrial-muted hover:text-industrial-text"
                }`}
              >
                <Icon size={12} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-5xl mx-auto space-y-6">
          {statusMsg && (
            <div className="p-3 bg-industrial-panel border border-industrial-accent/40 rounded-xl text-industrial-accent text-center font-bold">
              {statusMsg}
            </div>
          )}

          {/* Sub-Tab 1: Users & System Logs */}
          {activeSubTab === "users_logs" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* User management */}
              <div className="bg-industrial-panel p-4 border border-industrial-border rounded-xl space-y-3">
                <h3 className="font-extrabold text-xs text-industrial-text uppercase flex items-center">
                  <Users size={14} className="mr-1.5 text-industrial-accent" /> Users Directory
                </h3>
                {loadingList ? (
                  <div className="h-44 flex items-center justify-center"><Loader2 className="animate-spin text-industrial-accent" /></div>
                ) : (
                  <div className="divide-y divide-industrial-border">
                    {users.map(u => (
                      <div key={u.id} className="py-2.5 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-industrial-text text-sm">{u.username}</div>
                          <div className="text-[10px] text-industrial-muted font-mono mt-0.5">Created: {new Date(u.created_at).toLocaleDateString()}</div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <select
                            value={u.role}
                            onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                            className="bg-industrial-bg border border-industrial-border rounded px-2 py-1 text-xxs text-industrial-text"
                          >
                            <option value="viewer">Viewer</option>
                            <option value="editor">Editor</option>
                            <option value="admin">Admin</option>
                          </select>
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            className="p-1 rounded bg-industrial-danger/10 text-industrial-danger border border-industrial-danger/25 hover:bg-industrial-danger/25"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Logs */}
              <div className="bg-industrial-panel p-4 border border-industrial-border rounded-xl space-y-3">
                <h3 className="font-extrabold text-xs text-industrial-text uppercase flex items-center">
                  <ScrollText size={14} className="mr-1.5 text-industrial-accent" /> System Audit Logs
                </h3>
                {loadingList ? (
                  <div className="h-44 flex items-center justify-center"><Loader2 className="animate-spin text-industrial-accent" /></div>
                ) : (
                  <div className="max-h-72 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                    {logs.map(log => (
                      <div key={log.id} className="bg-industrial-bg/50 p-2.5 rounded border border-industrial-border text-xxs leading-relaxed">
                        <div className="flex items-center justify-between text-[10px] font-bold text-industrial-accent tracking-wider uppercase mb-1">
                          <span>{log.action}</span>
                          <span className="text-industrial-muted font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-industrial-text">{log.details}</p>
                        <div className="text-industrial-muted mt-1">Executor: <span className="font-semibold text-slate-300">{log.user || "System"}</span></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Sub-Tab 2: CRUD tables */}
          {activeSubTab === "crud" && (
            <div className="bg-industrial-panel p-4 border border-industrial-border rounded-xl space-y-4">
              <div className="flex items-center justify-between border-b border-industrial-border pb-3">
                <h3 className="font-extrabold text-xs text-industrial-text uppercase">Infrastructure Inventory</h3>
                <div className="flex space-x-1.5 text-xxs">
                  {[
                    { id: "pipelines", label: "Pipelines" },
                    { id: "refineries", label: "Refineries" },
                    { id: "operators", label: "Operators" },
                    { id: "terminals", label: "Terminals" }
                  ].map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setCrudCategory(cat.id as any)}
                      className={`px-2.5 py-1 rounded transition-colors ${
                        crudCategory === cat.id ? "bg-industrial-bg text-industrial-accent font-bold" : "text-industrial-muted hover:text-industrial-text"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* CRUD rendering grid */}
              <div className="max-h-[360px] overflow-y-auto">
                <table className="w-full text-left">
                  <thead className="bg-industrial-bg text-industrial-muted uppercase text-xxs border-b border-industrial-border">
                    <tr>
                      <th className="p-2.5">Name</th>
                      <th className="p-2.5">Owner / Operator</th>
                      <th className="p-2.5">Capacity / Length</th>
                      <th className="p-2.5 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-industrial-border text-xxs">
                    {crudCategory === "pipelines" && pipelines.map(p => (
                      <tr key={p.id} className="hover:bg-industrial-bg/30">
                        <td className="p-2.5 font-bold text-industrial-text">{p.name}</td>
                        <td className="p-2.5">{p.operator?.code}</td>
                        <td className="p-2.5 font-mono">{p.length} km</td>
                        <td className="p-2.5 text-center">
                          <button onClick={() => handleDeleteAsset(p.id, "pipelines")} className="text-industrial-danger hover:text-red-400">
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {crudCategory === "refineries" && refineries.map(r => (
                      <tr key={r.id} className="hover:bg-industrial-bg/30">
                        <td className="p-2.5 font-bold text-industrial-text">{r.name}</td>
                        <td className="p-2.5">{r.operator?.code}</td>
                        <td className="p-2.5 font-mono">{r.capacity} MMTPA</td>
                        <td className="p-2.5 text-center">
                          <button onClick={() => handleDeleteAsset(r.id, "refineries")} className="text-industrial-danger hover:text-red-400">
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {crudCategory === "operators" && operators.map(o => (
                      <tr key={o.id} className="hover:bg-industrial-bg/30">
                        <td className="p-2.5 font-bold text-industrial-text">{o.name}</td>
                        <td className="p-2.5 font-mono">{o.code}</td>
                        <td className="p-2.5">PSU Operator</td>
                        <td className="p-2.5 text-center">
                          <button onClick={() => handleDeleteAsset(o.id, "operators")} className="text-industrial-danger hover:text-red-400">
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {crudCategory === "terminals" && terminals.map(t => (
                      <tr key={t.id} className="hover:bg-industrial-bg/30">
                        <td className="p-2.5 font-bold text-industrial-text">{t.name}</td>
                        <td className="p-2.5">{t.operator?.code}</td>
                        <td className="p-2.5 font-mono">{t.capacity || "N/A"} MMTPA</td>
                        <td className="p-2.5 text-center">
                          <button onClick={() => handleDeleteAsset(t.id, "terminals")} className="text-industrial-danger hover:text-red-400">
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sub-Tab 3: Backup & Restore */}
          {activeSubTab === "backup" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
              {/* Backup */}
              <div className="bg-industrial-panel p-5 border border-industrial-border rounded-xl space-y-4">
                <h3 className="font-extrabold text-xs text-industrial-text uppercase flex items-center">
                  <Download size={14} className="mr-1.5 text-industrial-accent" /> Export JSON Package
                </h3>
                <p className="text-xxs text-industrial-muted leading-relaxed">
                  Download a complete backup dump of the OGIS system registry. The generated file includes all pipelines, refineries, operators, and LNG terminals geometries and descriptions.
                </p>
                <button
                  onClick={handleExportDB}
                  className="flex items-center justify-center w-full py-2 rounded bg-industrial-accent text-black font-bold hover:bg-industrial-accent/90 transition-colors"
                >
                  <Download size={12} className="mr-1.5" /> Download Database Backup
                </button>
              </div>

              {/* Restore */}
              <div className="bg-industrial-panel p-5 border border-industrial-border rounded-xl space-y-4">
                <h3 className="font-extrabold text-xs text-industrial-text uppercase flex items-center">
                  <Upload size={14} className="mr-1.5 text-industrial-warn" /> Restore JSON Package
                </h3>
                <p className="text-xxs text-industrial-danger leading-relaxed">
                  WARNING: Importing a backup file completely replaces all existing tables. All changes made since the backup will be permanently deleted.
                </p>
                
                <form onSubmit={handleImportDB} className="space-y-3">
                  <div className="border-2 border-dashed border-industrial-border hover:border-industrial-warn/40 transition-colors rounded p-3 text-center cursor-pointer relative bg-industrial-bg/30">
                    <input
                      type="file"
                      accept=".json"
                      required
                      onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    {importFile ? (
                      <div className="font-bold text-industrial-warn truncate">{importFile.name}</div>
                    ) : (
                      <div className="text-[10px] text-industrial-muted">Drag & drop database backup .json file.</div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={!importFile || importing}
                    className="w-full flex items-center justify-center py-2 rounded bg-industrial-danger hover:bg-industrial-danger/90 text-white font-bold disabled:opacity-30 disabled:pointer-events-none transition-colors"
                  >
                    {importing ? <RefreshCw size={12} className="animate-spin mr-1.5" /> : <Upload size={12} className="mr-1.5" />}
                    Overwrite & Restore Database
                  </button>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
