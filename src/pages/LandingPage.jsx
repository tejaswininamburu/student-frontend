import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Shield, Award, FileText, Users, GraduationCap, Lock } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function LandingPage() {
  const [regNo, setRegNo] = useState("");
  const { searchStudent, searchError, loading, adminLoggedIn } = useApp();
  const navigate = useNavigate();

  const handleSearch = async () => {
    if (!regNo.trim()) return;
    const success = await searchStudent(regNo);
    if (success) navigate("/student");
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)", fontFamily: "'Segoe UI', sans-serif", color: "white" }}>

      {/* Header */}
      <header style={{ padding: "20px 40px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ background: "linear-gradient(135deg, #3b82f6, #1d4ed8)", borderRadius: 12, padding: 10 }}>
            <GraduationCap size={28} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18 }}>EduProfile</div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>Student Achievement System</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => navigate("/login")} style={{ background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.4)", color: "#93c5fd", padding: "8px 20px", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600 }}>
            Student Login
          </button>
          <button onClick={() => navigate("/admin")} style={{ background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.4)", color: "#a78bfa", padding: "8px 20px", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
            <Shield size={16} /> Admin Login
          </button>
        </div>
      </header>

      {/* Hero */}
      <div style={{ textAlign: "center", padding: "80px 20px 60px" }}>
        <div style={{ display: "inline-block", background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.3)", borderRadius: 20, padding: "6px 16px", fontSize: 13, color: "#93c5fd", marginBottom: 24 }}>
          Centralized Digital Portfolio Management
        </div>
        <h1 style={{ fontSize: "clamp(36px, 6vw, 64px)", fontWeight: 900, lineHeight: 1.1, marginBottom: 20, letterSpacing: "-2px" }}>
          Student Achievement &<br />
          <span style={{ background: "linear-gradient(90deg, #3b82f6, #06b6d4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Profile Management
          </span>
        </h1>
        <p style={{ fontSize: 18, color: "#94a3b8", maxWidth: 540, margin: "0 auto 50px", lineHeight: 1.7 }}>
          One centralized system to store, verify, and analyze complete student records, documents, and achievements throughout the academic lifecycle.
        </p>

        {/* Search Box */}
        {adminLoggedIn ? (
          // Admin is logged in — show search
          <div style={{ maxWidth: 500, margin: "0 auto", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 16, padding: 24 }}>
            <div style={{ fontSize: 14, color: "#94a3b8", marginBottom: 12, textAlign: "left", display: "flex", alignItems: "center", gap: 6 }}>
              <Shield size={14} color="#a78bfa" /> Admin Search — Enter Registration Number
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <input
                value={regNo}
                onChange={e => setRegNo(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSearch()}
                placeholder="e.g. 22BCS001"
                style={{ flex: 1, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 10, padding: "12px 16px", color: "white", fontSize: 15, outline: "none" }}
              />
              <button
                onClick={handleSearch}
                disabled={loading}
                style={{ background: loading ? "#334155" : "linear-gradient(135deg, #3b82f6, #1d4ed8)", border: "none", borderRadius: 10, padding: "12px 20px", color: "white", cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 14 }}>
                <Search size={18} /> {loading ? "Searching..." : "Search"}
              </button>
            </div>
            {searchError && <div style={{ color: "#f87171", fontSize: 13, marginTop: 10 }}>{searchError}</div>}
            <button onClick={() => navigate("/admin/dashboard")} style={{ marginTop: 12, background: "none", border: "none", color: "#a78bfa", cursor: "pointer", fontSize: 13, textDecoration: "underline" }}>
              Go to Admin Dashboard →
            </button>
          </div>
        ) : (
          // Not logged in — show lock message
          <div style={{ maxWidth: 500, margin: "0 auto", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, padding: 32, textAlign: "center" }}>
            <div style={{ background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: "50%", width: 60, height: 60, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <Lock size={28} color="#a78bfa" />
            </div>
            <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>
              Admin Access Required
            </div>
            <div style={{ color: "#64748b", fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
              Student profile search is restricted to authorized administrators only. Please login with your admin credentials to search and view student profiles.
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <button onClick={() => navigate("/admin")} style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)", border: "none", borderRadius: 10, padding: "11px 24px", color: "white", cursor: "pointer", fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
                <Shield size={16} /> Login as Admin
              </button>
              <button onClick={() => navigate("/login")} style={{ background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.4)", borderRadius: 10, padding: "11px 24px", color: "#93c5fd", cursor: "pointer", fontWeight: 600, fontSize: 14 }}>
                Student Login
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Feature Cards */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 20px 80px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
        {[
          { icon: <Users size={24} />, title: "Student Profiles", desc: "Complete personal, academic, and contact information in one place.", color: "#3b82f6" },
          { icon: <FileText size={24} />, title: "Document Repository", desc: "Secure storage of Aadhaar, PAN, mark memos, and official certificates.", color: "#10b981" },
          { icon: <Award size={24} />, title: "Achievement Tracking", desc: "Hackathons, internships, research, sports, and cultural milestones.", color: "#f59e0b" },
          { icon: <Shield size={24} />, title: "Admin Dashboard", desc: "Quick retrieval using registration number for verification and accreditation.", color: "#8b5cf6" },
        ].map((f, i) => (
          <div key={i}
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, padding: 24, transition: "transform 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateY(-4px)"}
            onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>
            <div style={{ background: f.color + "22", border: `1px solid ${f.color}44`, borderRadius: 10, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", color: f.color, marginBottom: 14 }}>
              {f.icon}
            </div>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{f.title}</div>
            <div style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.6 }}>{f.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

