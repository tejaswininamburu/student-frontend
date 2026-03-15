import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const { loginAdminHandler, loading } = useApp();
  const navigate = useNavigate();

  const handle = async () => {
    setError("");
    if (!email || !pass) {
      setError("Please enter email and password");
      return;
    }
    const success = await loginAdminHandler(email, pass);
    if (success) navigate("/admin/dashboard");
    else setError("Invalid admin credentials");
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0f172a, #1e3a5f)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', sans-serif", color: "white" }}>
      <div style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 20, padding: 40, width: "100%", maxWidth: 420 }}>

        <button onClick={() => navigate("/")} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 13, marginBottom: 28 }}>
          <ArrowLeft size={14} /> Back to Home
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
          <div style={{ background: "rgba(139,92,246,0.2)", border: "1px solid rgba(139,92,246,0.4)", borderRadius: 12, padding: 10 }}>
            <Shield size={24} color="#a78bfa" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 20 }}>Admin Portal</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>Restricted Access</div>
          </div>
        </div>

        {/* Email */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, color: "#94a3b8", display: "block", marginBottom: 6 }}>
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handle()}
            placeholder="admin@university.edu"
            style={{ width: "100%", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10, padding: "12px 16px", color: "white", fontSize: 14, outline: "none", boxSizing: "border-box" }}
          />
        </div>

        {/* Password */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, color: "#94a3b8", display: "block", marginBottom: 6 }}>
            Password
          </label>
          <div style={{ position: "relative" }}>
            <input
              type={show ? "text" : "password"}
              value={pass}
              onChange={e => setPass(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handle()}
              placeholder="Enter admin password"
              style={{ width: "100%", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10, padding: "12px 16px", color: "white", fontSize: 14, outline: "none", boxSizing: "border-box" }}
            />
            <button onClick={() => setShow(!show)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#64748b", cursor: "pointer" }}>
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {error && <div style={{ color: "#f87171", fontSize: 13, marginBottom: 14 }}>{error}</div>}

        <button
          onClick={handle}
          disabled={loading}
          style={{ width: "100%", background: loading ? "#334155" : "linear-gradient(135deg, #7c3aed, #4f46e5)", border: "none", borderRadius: 10, padding: "13px", color: "white", fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", marginTop: 4 }}>
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <div style={{ fontSize: 12, color: "#475569", textAlign: "center", marginTop: 14 }}>
          Use your registered admin email and password
        </div>

      </div>
    </div>
  );
}