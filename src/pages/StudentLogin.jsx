import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function StudentLogin() {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    regNo: "",
    name: "",
    email: "",
    password: "",
    branch: "",
    program: "B.Tech",
    year: 1,
    section: "A",
    admissionCategory: "EAMCET",
  });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const { loginStudentHandler, loading } = useApp();
  const navigate = useNavigate();

  const handleChange = (e) => {
  const { name, value } = e.target;
  setFormData({
    ...formData,
    [name]: name === "year" ? Number(value) : value,
  });
};

  const handleSubmit = async () => {
    setError("");
    if (isRegister) {
      try {
        const { registerStudent } = await import("../api/axios");
        const { data } = await registerStudent(formData);
        localStorage.setItem("studentInfo", JSON.stringify(data));
        navigate("/student");
      } catch (err) {
        setError(err.response?.data?.message || "Registration failed");
      }
    } else {
      const success = await loginStudentHandler(formData.email, formData.password);
      if (success) navigate("/student");
      else setError("Invalid email or password");
    }
  };

  const inputStyle = {
    width: "100%",
    background: "rgba(255,255,255,0.07)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 10,
    padding: "12px 16px",
    color: "white",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
  };

  const selectStyle = {
    ...inputStyle,
    cursor: "pointer",
    backgroundColor: "#1e293b",
  };

  const labelStyle = {
    fontSize: 13,
    color: "#94a3b8",
    display: "block",
    marginBottom: 6,
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0f172a, #1e3a5f)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', sans-serif", color: "white", padding: 20 }}>
      <div style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 20, padding: 40, width: "100%", maxWidth: 480 }}>

        <button onClick={() => navigate("/")} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 13, marginBottom: 28 }}>
          <ArrowLeft size={14} /> Back to Home
        </button>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
          <div style={{ background: "rgba(59,130,246,0.2)", border: "1px solid rgba(59,130,246,0.4)", borderRadius: 12, padding: 10 }}>
            <GraduationCap size={24} color="#60a5fa" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 20 }}>{isRegister ? "Student Register" : "Student Login"}</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>{isRegister ? "Create your account" : "Welcome back!"}</div>
          </div>
        </div>

        {/* Register Fields */}
        {isRegister && (
          <>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Registration Number</label>
              <input
                name="regNo"
                value={formData.regNo}
                onChange={handleChange}
                placeholder="e.g. 231FAXXXX"
                style={inputStyle}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Full Name</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                style={inputStyle}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Branch</label>
              <select name="branch" value={formData.branch} onChange={handleChange} style={selectStyle}>
                <option value="">-- Select Branch --</option>
                <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                <option value="Electronics & Communication Engineering">Electronics & Communication Engineering</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Civil Engineering">Civil Engineering</option>
                <option value="Electrical Engineering">Electrical Engineering</option>
              </select>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
              <div>
                <label style={labelStyle}>Year</label>
                <select name="year" value={formData.year} onChange={handleChange} style={selectStyle}>
                  <option value={1}>Year 1</option>
                  <option value={2}>Year 2</option>
                  <option value={3}>Year 3</option>
                  <option value={4}>Year 4</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Section</label>
                <select name="section" value={formData.section} onChange={handleChange} style={selectStyle}>
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </select>
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Admission Category</label>
              <select name="admissionCategory" value={formData.admissionCategory} onChange={handleChange} style={selectStyle}>
                <option value="EAMCET">EAMCET</option>
                <option value="VSAT">VSAT</option>
                <option value="JEE">JEE</option>
                <option value="Management">Management</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </>
        )}

        {/* Common Fields */}
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Email</label>
          <input
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            style={inputStyle}
          />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Password</label>
          <div style={{ position: "relative" }}>
            <input
              name="password"
              type={show ? "text" : "password"}
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
              style={inputStyle}
            />
            <button onClick={() => setShow(!show)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#64748b", cursor: "pointer" }}>
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {error && <div style={{ color: "#f87171", fontSize: 13, marginBottom: 14 }}>{error}</div>}

        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{ width: "100%", background: loading ? "#334155" : "linear-gradient(135deg, #3b82f6, #1d4ed8)", border: "none", borderRadius: 10, padding: "13px", color: "white", fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", marginTop: 4 }}>
          {loading ? "Please wait..." : isRegister ? "Register" : "Login"}
        </button>

        
        <div style={{ textAlign: "center", marginTop: 16, fontSize: 14, color: "#64748b" }}>
  {isRegister ? "Already have an account?" : "Don't have an account?"}
  <button onClick={() => { setIsRegister(!isRegister); setError(""); }}
    style={{ background: "none", border: "none", color: "#60a5fa", cursor: "pointer", fontWeight: 600, marginLeft: 6 }}>
    {isRegister ? "Login" : "Register"}
  </button>
</div>

{!isRegister && (
  <div style={{ textAlign: "center", marginTop: 10 }}>
    <button onClick={() => navigate("/forgot-password")}
      style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: 13, textDecoration: "underline" }}>
      Forgot Password?
    </button>
  </div>
)}

      </div>
    </div>
  );
}