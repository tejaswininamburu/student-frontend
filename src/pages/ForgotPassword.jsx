import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Mail, GraduationCap } from "lucide-react";
import axios from "axios";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async () => {
    setError(""); setSuccess("");
    if (!email.trim()) { setError("Please enter your email!"); return; }
    try {
      setLoading(true);
      const { data } = await axios.post(
        "https://student-backend-09o3.onrender.com/api/auth/forgot-password",
        { email }
      );
      setSuccess(data.message);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0f172a, #1e3a5f)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', sans-serif", color: "white", padding: 20 }}>
      <div style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 20, padding: 40, width: "100%", maxWidth: 420 }}>

        <button onClick={() => navigate("/login")} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 13, marginBottom: 28 }}>
          <ArrowLeft size={14}/> Back to Login
        </button>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
          <div style={{ background: "rgba(59,130,246,0.2)", border: "1px solid rgba(59,130,246,0.4)", borderRadius: 12, padding: 10 }}>
            <GraduationCap size={24} color="#60a5fa" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 20 }}>Forgot Password</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>We'll send a reset link to your email</div>
          </div>
        </div>

        {!success ? (
          <>
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 13, color: "#94a3b8", display: "block", marginBottom: 6 }}>
                Registered Email Address
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSubmit()}
                  placeholder="Enter your registered email"
                  style={{ width: "100%", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10, padding: "12px 16px 12px 44px", color: "white", fontSize: 14, outline: "none", boxSizing: "border-box" }}
                />
                <Mail size={16} color="#64748b" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }} />
              </div>
            </div>

            {error && (
              <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "10px 14px", color: "#f87171", fontSize: 13, marginBottom: 16 }}>
                ❌ {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              style={{ width: "100%", background: loading ? "#334155" : "linear-gradient(135deg, #3b82f6, #1d4ed8)", border: "none", borderRadius: 10, padding: "13px", color: "white", fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer" }}>
              {loading ? "Sending..." : "Send Reset Link"}
            </button>

            <div style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: "#64748b" }}>
              Remember your password?
              <button onClick={() => navigate("/login")} style={{ background: "none", border: "none", color: "#60a5fa", cursor: "pointer", fontWeight: 600, marginLeft: 6 }}>
                Login
              </button>
            </div>
          </>
        ) : (
          // Success state
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>📧</div>
            <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8, color: "#6ee7b7" }}>Email Sent!</div>
            <div style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.7, marginBottom: 24 }}>
              We sent a password reset link to <strong style={{ color: "white" }}>{email}</strong>. Check your inbox and click the link to reset your password.
            </div>
            <div style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", borderRadius: 10, padding: "12px 16px", color: "#fcd34d", fontSize: 13, marginBottom: 24 }}>
              ⚠️ Link expires in 15 minutes!
            </div>
            <button onClick={() => navigate("/login")} style={{ width: "100%", background: "linear-gradient(135deg, #3b82f6, #1d4ed8)", border: "none", borderRadius: 10, padding: "13px", color: "white", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>
              Back to Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
}