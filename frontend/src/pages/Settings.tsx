import React, { useState } from "react";
import { Settings as SettingsIcon, LogIn, LogOut, Shield, ShieldAlert, Key, UserCheck } from "lucide-react";
import { API_URL } from "../App";

interface SettingsProps {
  token: string | null;
  setToken: (token: string | null) => void;
  user: { username: string; role: string } | null;
  setUser: (user: any) => void;
}

const Settings: React.FC<SettingsProps> = ({
  token,
  setToken,
  user,
  setUser
}) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const details = new URLSearchParams();
      details.append("username", username);
      details.append("password", password);

      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: details
      });

      if (res.ok) {
        const data = await res.json();
        setToken(data.access_token);
        setUsername("");
        setPassword("");
      } else {
        const errData = await res.json();
        setErrorMsg(errData.detail || "Authentication failed. Validate credentials.");
      }
    } catch (err) {
      setErrorMsg("Failed to connect to API server. Check if backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
  };

  const fillDemoAccount = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#0B0F19] overflow-hidden animate-fade-in text-xs">
      <div className="h-14 border-b border-industrial-border bg-industrial-panel flex items-center px-6 shrink-0">
        <div className="flex items-center space-x-2">
          <SettingsIcon size={16} className="text-industrial-accent" />
          <h2 className="font-extrabold text-sm tracking-wider uppercase text-industrial-text">Settings & Authentication</h2>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-md mx-auto space-y-6">
          {/* Active Status Panel */}
          <div className="bg-industrial-panel border border-industrial-border p-5 rounded-xl space-y-4">
            <h3 className="font-extrabold text-xs text-industrial-text uppercase flex items-center">
              <Shield size={14} className="mr-1.5 text-industrial-accent" /> Security Session Status
            </h3>
            
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-3 bg-industrial-accent/5 border border-industrial-accent/25 px-4 py-3 rounded-lg">
                  <UserCheck size={18} className="text-industrial-accent" />
                  <div>
                    <div className="font-bold text-sm text-industrial-text">Logged in as {user.username}</div>
                    <div className="text-[10px] text-industrial-muted mt-0.5 uppercase tracking-wider font-semibold">User Role: {user.role}</div>
                  </div>
                </div>

                <div className="space-y-1.5 leading-relaxed text-xxs text-industrial-muted">
                  <p>
                    Your active role allows you to {user.role === "admin" ? "manage all settings, edit layers, view logs, and backup database." : user.role === "editor" ? "draw new GIS elements and index reference documents." : "view infrastructure details and query GIS layers."}
                  </p>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center w-full py-2 rounded bg-industrial-danger/10 hover:bg-industrial-danger/20 text-industrial-danger border border-industrial-danger/25 font-bold transition-all"
                >
                  <LogOut size={12} className="mr-1.5" /> Terminate Session
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center space-x-3 bg-industrial-warn/5 border border-industrial-warn/25 px-4 py-3 rounded-lg text-industrial-warn">
                  <ShieldAlert size={18} />
                  <div>
                    <div className="font-bold text-sm">Viewer Guest Session</div>
                    <div className="text-[10px] opacity-80 mt-0.5">Drafting saves and CRUD edits locked.</div>
                  </div>
                </div>

                <p className="text-xxs text-industrial-muted leading-relaxed">
                  Authentication grants access to GIS drawing persistence, upload configurations, user role configurations, and audit logging.
                </p>

                {/* Login Form */}
                <form onSubmit={handleLogin} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-industrial-muted font-semibold">Username</label>
                    <input
                      type="text"
                      required
                      placeholder="Enter username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full h-8 px-2.5 rounded bg-industrial-bg border border-industrial-border focus:outline-none focus:border-industrial-accent text-industrial-text"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-industrial-muted font-semibold">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-8 px-2.5 rounded bg-industrial-bg border border-industrial-border focus:outline-none focus:border-industrial-accent text-industrial-text"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center h-8 rounded bg-industrial-accent text-black font-bold hover:bg-industrial-accent/90 disabled:opacity-50 transition-all font-semibold"
                  >
                    {loading ? "Verifying..." : "Sign In"}
                  </button>

                  {errorMsg && (
                    <div className="p-2 rounded bg-industrial-danger/10 border border-industrial-danger/25 text-industrial-danger text-center text-xxs font-semibold">
                      {errorMsg}
                    </div>
                  )}
                </form>
              </div>
            )}
          </div>

          {/* Demo Credentials Info card */}
          {!user && (
            <div className="bg-industrial-panel border border-industrial-border p-5 rounded-xl space-y-3">
              <h3 className="font-extrabold text-xs text-industrial-text uppercase flex items-center">
                <Key size={14} className="mr-1.5 text-industrial-accent" /> Demo Accounts Index
              </h3>
              <p className="text-xxs text-industrial-muted leading-relaxed">
                Click a credentials tier card below to autofill inputs and login immediately for testing.
              </p>
              
              <div className="grid grid-cols-3 gap-2 text-xxs">
                {[
                  { u: "admin", p: "admin123", label: "Admin Tier", desc: "Full permissions" },
                  { u: "editor", p: "editor123", label: "Editor Tier", desc: "Draw & index" },
                  { u: "viewer", p: "viewer123", label: "Viewer Tier", desc: "Read only" }
                ].map(tier => (
                  <button
                    key={tier.u}
                    onClick={() => fillDemoAccount(tier.u, tier.p)}
                    className="p-2.5 rounded bg-industrial-bg border border-industrial-border hover:border-industrial-accent/30 text-left transition-colors"
                  >
                    <div className="font-bold text-industrial-text">{tier.label}</div>
                    <div className="text-[10px] text-industrial-muted mt-1">U: {tier.u}</div>
                    <div className="text-[10px] text-industrial-muted">P: {tier.p}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
