import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, User, GraduationCap, Camera } from "lucide-react";
import { useApp } from "../context/AppContext";
import axios from "axios";

export default function EditProfile() {
  const { currentStudent, setCurrentStudent } = useApp();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: currentStudent?.name || "",
    phone: currentStudent?.phone || "",
    dob: currentStudent?.dob || "",
    gender: currentStudent?.gender || "Male",
    blood: currentStudent?.blood || "",
    address: currentStudent?.address || "",
    cgpa: currentStudent?.cgpa || "",
    year: currentStudent?.year || 1,
    section: currentStudent?.section || "A",
  });

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(currentStudent?.photo || null);
  const [loading, setLoading] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [photoSuccess, setPhotoSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "year" || name === "cgpa" ? Number(value) : value,
    });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Photo must be less than 5MB!");
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setPhotoError("");
  };

  const handlePhotoUpload = async () => {
    if (!photoFile) { setPhotoError("Please select a photo!"); return; }
    try {
      setPhotoLoading(true);
      setPhotoError(""); setPhotoSuccess("");
      const studentInfo = JSON.parse(localStorage.getItem("studentInfo"));
      const data = new FormData();
      data.append("photo", photoFile);
      const { data: res } = await axios.post(
        "https://student-backend-09o3.onrender.com/api/students/photo",
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${studentInfo.token}`,
          },
        }
      );
      // Update context and localStorage
      const updated = { ...currentStudent, photo: res.photo };
      localStorage.setItem("studentInfo", JSON.stringify({ ...studentInfo, photo: res.photo }));
      setCurrentStudent(updated);
      setPhotoSuccess("Photo updated successfully! ✅");
      setPhotoLoading(false);
    } catch (err) {
      setPhotoError(err.response?.data?.message || "Photo upload failed");
      setPhotoLoading(false);
    }
  };

  const handleSubmit = async () => {
    setError(""); setSuccess("");
    try {
      setLoading(true);
      const studentInfo = JSON.parse(localStorage.getItem("studentInfo"));
      const { data } = await axios.put(
        "https://student-backend-09o3.onrender.com/api/students/profile",
        formData,
        { headers: { Authorization: `Bearer ${studentInfo.token}` } }
      );
      const updated = { ...studentInfo, ...data };
      localStorage.setItem("studentInfo", JSON.stringify(updated));
      setCurrentStudent(updated);
      setSuccess("Profile updated successfully! ✅");
      setLoading(false);
      setTimeout(() => navigate("/student"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
      setLoading(false);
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
    width: "100%",
    backgroundColor: "#0f172a",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 10,
    padding: "12px 16px",
    color: "white",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
    cursor: "pointer",
  };

  const labelStyle = {
    fontSize: 13,
    color: "#94a3b8",
    display: "block",
    marginBottom: 6,
  };

  if (!currentStudent) { navigate("/"); return null; }

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", color: "white", fontFamily: "'Segoe UI', sans-serif" }}>
      <style>{`select option { background-color: #0f172a !important; color: white !important; }`}</style>

      {/* Top bar */}
      <div style={{ background: "rgba(255,255,255,0.03)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "14px 30px", display: "flex", alignItems: "center", gap: 16 }}>
        <button onClick={() => navigate("/student")} style={{ background: "none", border: "1px solid rgba(255,255,255,0.15)", color: "#94a3b8", borderRadius: 8, padding: "6px 14px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
          <ArrowLeft size={14}/> Back
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <GraduationCap size={20} color="#3b82f6"/>
          <span style={{ fontWeight: 700, fontSize: 15 }}>Edit Profile</span>
        </div>
      </div>

      <div style={{ maxWidth: 800, margin: "0 auto", padding: "30px 20px" }}>

        {/* Profile Photo Section */}
        <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 24, marginBottom: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
            <Camera size={16} color="#3b82f6"/> Profile Photo
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>

            {/* Photo Preview */}
            <div style={{ position: "relative" }}>
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Profile"
                  style={{ width: 100, height: 100, borderRadius: "50%", objectFit: "cover", border: "3px solid rgba(59,130,246,0.5)" }}
                />
              ) : (
                <div style={{ width: 100, height: 100, borderRadius: "50%", background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 800, border: "3px solid rgba(59,130,246,0.5)" }}>
                  {currentStudent.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* Upload Controls */}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, color: "#64748b", marginBottom: 12 }}>
                Upload a clear profile photo. JPG or PNG only, max 5MB.
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  onChange={handlePhotoChange}
                  style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10, padding: "8px 12px", color: "white", fontSize: 13, cursor: "pointer" }}
                />
                <button
                  onClick={handlePhotoUpload}
                  disabled={photoLoading || !photoFile}
                  style={{ background: photoLoading || !photoFile ? "#334155" : "linear-gradient(135deg, #3b82f6, #1d4ed8)", border: "none", borderRadius: 10, padding: "10px 20px", color: "white", cursor: photoLoading || !photoFile ? "not-allowed" : "pointer", fontWeight: 600, fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
                  <Camera size={14}/> {photoLoading ? "Uploading..." : "Upload Photo"}
                </button>
              </div>
              {photoError && <div style={{ color: "#f87171", fontSize: 12, marginTop: 8 }}>{photoError}</div>}
              {photoSuccess && <div style={{ color: "#6ee7b7", fontSize: 12, marginTop: 8 }}>{photoSuccess}</div>}
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 24, marginBottom: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
            <User size={16} color="#3b82f6"/> Personal Information
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 16 }}>
            <div>
              <label style={labelStyle}>Full Name</label>
              <input name="name" value={formData.name} onChange={handleChange} placeholder="Enter full name" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Date of Birth</label>
              <input name="dob" type="date" value={formData.dob} onChange={handleChange} style={{ ...inputStyle, colorScheme: "dark" }} />
            </div>
            <div>
              <label style={labelStyle}>Gender</label>
              <select name="gender" value={formData.gender} onChange={handleChange} style={selectStyle}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Blood Group</label>
              <select name="blood" value={formData.blood} onChange={handleChange} style={selectStyle}>
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Phone Number</label>
              <input name="phone" value={formData.phone} onChange={handleChange} placeholder="Enter phone number" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Address</label>
              <input name="address" value={formData.address} onChange={handleChange} placeholder="Enter address" style={inputStyle} />
            </div>
          </div>
        </div>

        {/* Academic Information */}
        <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 24, marginBottom: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
            <GraduationCap size={16} color="#3b82f6"/> Academic Information
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 16 }}>
            <div>
              <label style={labelStyle}>Current Year</label>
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
            <div>
              <label style={labelStyle}>Current CGPA</label>
              <input name="cgpa" type="number" step="0.01" min="0" max="10" value={formData.cgpa} onChange={handleChange} placeholder="e.g. 8.5" style={inputStyle} />
            </div>
          </div>
        </div>

        {/* Error / Success */}
        {error && (
          <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 10, padding: "12px 16px", color: "#f87171", fontSize: 14, marginBottom: 16 }}>
            ❌ {error}
          </div>
        )}
        {success && (
          <div style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", borderRadius: 10, padding: "12px 16px", color: "#6ee7b7", fontSize: 14, marginBottom: 16 }}>
            {success}
          </div>
        )}

        {/* Save Button */}
        <button onClick={handleSubmit} disabled={loading} style={{ width: "100%", background: loading ? "#334155" : "linear-gradient(135deg, #3b82f6, #1d4ed8)", border: "none", borderRadius: 12, padding: "14px", color: "white", fontSize: 16, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <Save size={18} /> {loading ? "Saving..." : "Save Changes"}
        </button>

      </div>
    </div>
  );
}