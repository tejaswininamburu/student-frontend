import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, User, FileText, Award, GraduationCap, Trophy, Briefcase, BookOpen, Cpu, Dumbbell, Music, Calendar, ChevronRight, Plus, XCircle, LogOut, ExternalLink } from "lucide-react";
import { useApp } from "../context/AppContext";
import { getMyAchievements, deleteAchievement, getMyDocuments, deleteDocument } from "../api/axios";
import axios from "axios";

const typeIcon = {
  "Hackathon": <Cpu size={14}/>,
  "Internship": <Briefcase size={14}/>,
  "Research Publication": <BookOpen size={14}/>,
  "Technical Competition": <Trophy size={14}/>,
  "Cultural Achievement": <Music size={14}/>,
  "Sports Achievement": <Dumbbell size={14}/>,
  "Workshop & Seminar": <Calendar size={14}/>
};

const typeColor = {
  "Hackathon": "#3b82f6",
  "Internship": "#10b981",
  "Research Publication": "#8b5cf6",
  "Technical Competition": "#f59e0b",
  "Cultural Achievement": "#ec4899",
  "Sports Achievement": "#ef4444",
  "Workshop & Seminar": "#06b6d4"
};

const documentTypes = [
  "Aadhaar Card",
  "PAN Card",
  "Mark Memo (10th)",
  "Mark Memo (12th)",
  "Mark Memo (Diploma)",
  "Voter ID",
  "APAAR / ABC ID",
  "Transfer Certificate",
  "Migration Certificate",
  "Income Certificate",
  "Caste Certificate",
  "Residence Certificate",
  "Other",
];

// ─── Documents Tab ─────────────────────────────────────────────────────────
function DocumentsTab() {
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [selectedType, setSelectedType] = useState("Aadhaar Card");
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => { fetchDocs(); }, []);

  const fetchDocs = async () => {
    try {
      const { data } = await getMyDocuments();
      setDocuments(data);
    } catch (err) { console.log(err); }
  };

  const handleUpload = async () => {
    setError(""); setSuccess("");
    if (!selectedFile) { setError("Please select a file!"); return; }
    try {
      setUploading(true);
      const studentInfo = JSON.parse(localStorage.getItem("studentInfo"));
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("type", selectedType);
      await axios.post("https://student-backend-09o3.onrender.com/api/documents/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${studentInfo.token}`,
        },
      });
      setSuccess("Document uploaded successfully! ✅");
      setSelectedFile(null);
      fetchDocs();
      setUploading(false);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this document?")) return;
    try { await deleteDocument(id); fetchDocs(); }
    catch (err) { console.log(err); }
  };

  const selectStyle = {
    width: "100%",
    backgroundColor: "#0f172a",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 10,
    padding: "10px 14px",
    color: "white",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
    cursor: "pointer",
  };

  return (
    <div>
      <style>{`select option { background-color: #0f172a !important; color: white !important; }`}</style>

      {/* Upload Section */}
      <div style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.25)", borderRadius: 16, padding: 24, marginBottom: 24 }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Upload Document</div>
        <div style={{ fontSize: 13, color: "#64748b", marginBottom: 16 }}>
          📌 Aadhaar, PAN, Voter ID, APAAR allow only one copy. Others allow multiple uploads.
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 14 }}>
          <div>
            <label style={{ fontSize: 13, color: "#94a3b8", display: "block", marginBottom: 6 }}>Document Type</label>
            <select value={selectedType} onChange={e => setSelectedType(e.target.value)} style={selectStyle}>
              {documentTypes.map(t => (
                <option key={t} value={t} style={{ backgroundColor: "#0f172a", color: "white" }}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 13, color: "#94a3b8", display: "block", marginBottom: 6 }}>
              Select File (PDF or Image, max 5MB)
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={e => setSelectedFile(e.target.files[0])}
              style={{ width: "100%", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10, padding: "10px 14px", color: "white", fontSize: 14, outline: "none", boxSizing: "border-box", cursor: "pointer" }}
            />
          </div>
        </div>
        {selectedFile && (
          <div style={{ marginTop: 10, fontSize: 13, color: "#94a3b8" }}>
            Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
          </div>
        )}
        {error && <div style={{ color: "#f87171", fontSize: 13, marginTop: 10 }}>{error}</div>}
        {success && <div style={{ color: "#6ee7b7", fontSize: 13, marginTop: 10 }}>{success}</div>}
        <button onClick={handleUpload} disabled={uploading}
          style={{ marginTop: 16, background: uploading ? "#334155" : "linear-gradient(135deg, #3b82f6, #1d4ed8)", border: "none", borderRadius: 10, padding: "11px 28px", color: "white", cursor: uploading ? "not-allowed" : "pointer", fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
          <FileText size={16} /> {uploading ? "Uploading..." : "Upload Document"}
        </button>
      </div>

      {/* Documents List */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        {documents.length === 0 ? (
          <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 40, textAlign: "center", color: "#64748b", gridColumn: "1/-1" }}>
            No documents uploaded yet!
          </div>
        ) : (
          documents.map((doc) => (
            <div key={doc._id} style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${doc.status === "Verified" ? "rgba(16,185,129,0.25)" : doc.status === "Rejected" ? "rgba(239,68,68,0.25)" : "rgba(245,158,11,0.25)"}`, borderRadius: 14, padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <div style={{ background: doc.status === "Verified" ? "rgba(16,185,129,0.15)" : doc.status === "Rejected" ? "rgba(239,68,68,0.15)" : "rgba(245,158,11,0.15)", borderRadius: 10, padding: 10 }}>
                  <FileText size={22} color={doc.status === "Verified" ? "#10b981" : doc.status === "Rejected" ? "#ef4444" : "#f59e0b"} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{doc.type}</div>
                  <div style={{ fontSize: 11, color: "#64748b" }}>{new Date(doc.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                <span style={{ background: doc.status === "Verified" ? "rgba(16,185,129,0.15)" : doc.status === "Rejected" ? "rgba(239,68,68,0.15)" : "rgba(245,158,11,0.15)", color: doc.status === "Verified" ? "#6ee7b7" : doc.status === "Rejected" ? "#f87171" : "#fcd34d", borderRadius: 6, padding: "3px 10px", fontSize: 11, fontWeight: 600 }}>
                  {doc.status === "Verified" ? "✅ Verified" : doc.status === "Rejected" ? "❌ Rejected" : "⏳ Pending"}
                </span>
                <div style={{ display: "flex", gap: 6 }}>
                  <a href={doc.fileUrl} target="_blank" rel="noreferrer" style={{ background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.3)", color: "#93c5fd", borderRadius: 7, padding: "4px 12px", cursor: "pointer", fontSize: 11, textDecoration: "none" }}>
                    View
                  </a>
                  {doc.status !== "Verified" && (
                    <button onClick={() => handleDelete(doc._id)} style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", borderRadius: 7, padding: "4px 12px", cursor: "pointer", fontSize: 11 }}>
                      Delete
                    </button>
                  )}
                </div>
              </div>
              {doc.adminComment && (
                <div style={{ marginTop: 8, fontSize: 11, color: "#f87171", fontStyle: "italic" }}>
                  ⚠️ {doc.adminComment}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ─── Main Dashboard ────────────────────────────────────────────────────────
export default function StudentDashboard() {
  const { currentStudent, logoutStudent } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState("profile");
  const [achievements, setAchievements] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [achievementFilter, setAchievementFilter] = useState("All");
  const [formData, setFormData] = useState({
    title: "",
    type: "Hackathon",
    description: "",
    prize: "",
    year: "2024-25",
    semester: "Sem 1",
  });
  const [certificateFile, setCertificateFile] = useState(null);
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    if (!currentStudent) { navigate("/"); return; }
    fetchAchievements();
  }, [currentStudent]);

  const fetchAchievements = async () => {
    try {
      const { data } = await getMyAchievements();
      setAchievements(data);
    } catch (err) { console.log(err); }
  };

  const handleAddAchievement = async () => {
    setFormError("");
    if (!formData.title || !formData.description) {
      setFormError("Title and description are required!");
      return;
    }
    try {
      setFormLoading(true);
      const studentInfo = JSON.parse(localStorage.getItem("studentInfo"));
      const data = new FormData();
      data.append("title", formData.title);
      data.append("type", formData.type);
      data.append("description", formData.description);
      data.append("prize", formData.prize);
      data.append("year", formData.year);
      data.append("semester", formData.semester);
      if (certificateFile) {
        data.append("certificate", certificateFile);
      }
      await axios.post("https://student-backend-09o3.onrender.com/api/achievements", data, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${studentInfo.token}`,
        },
      });
      setShowForm(false);
      setFormData({ title: "", type: "Hackathon", description: "", prize: "", year: "2024-25", semester: "Sem 1" });
      setCertificateFile(null);
      fetchAchievements();
      setFormLoading(false);
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to add achievement");
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this achievement?")) return;
    try { await deleteAchievement(id); fetchAchievements(); }
    catch (err) { console.log(err); }
  };

  if (!currentStudent) return null;
  const s = currentStudent;

  // Filter achievements
  const filteredAchievements = achievementFilter === "All"
    ? achievements
    : achievements.filter(a => a.type === achievementFilter);

  const inputStyle = {
    width: "100%",
    background: "rgba(255,255,255,0.07)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 10,
    padding: "10px 14px",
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
    padding: "10px 14px",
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

  const tabs = [
    { id: "profile", label: "Profile", icon: <User size={16}/> },
    { id: "documents", label: "Documents", icon: <FileText size={16}/> },
    { id: "achievements", label: "Achievements", icon: <Award size={16}/> },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", color: "white", fontFamily: "'Segoe UI', sans-serif" }}>
      <style>{`
        select option { background-color: #0f172a !important; color: white !important; }
        select:focus { outline: none; }
      `}</style>

      {/* Top bar */}
      <div style={{ background: "rgba(255,255,255,0.03)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "14px 30px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button onClick={() => navigate("/")} style={{ background: "none", border: "1px solid rgba(255,255,255,0.15)", color: "#94a3b8", borderRadius: 8, padding: "6px 14px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
            <ArrowLeft size={14}/> Back
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <GraduationCap size={20} color="#3b82f6"/>
            <span style={{ fontWeight: 700, fontSize: 15 }}>EduProfile</span>
            <ChevronRight size={14} color="#475569"/>
            <span style={{ color: "#94a3b8", fontSize: 14 }}>{s.regNo}</span>
          </div>
        </div>
        <button onClick={() => { logoutStudent(); navigate("/"); }} style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", borderRadius: 8, padding: "7px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
          <LogOut size={14}/> Logout
        </button>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "30px 20px" }}>

        {/* Student Header Card */}
        <div style={{ background: "linear-gradient(135deg, rgba(59,130,246,0.15), rgba(139,92,246,0.1))", border: "1px solid rgba(59,130,246,0.25)", borderRadius: 20, padding: "28px 32px", marginBottom: 28, display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
          {s.photo ? (
            <img src={s.photo} alt={s.name} style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", border: "3px solid rgba(59,130,246,0.5)" }} />
          ) : (
            <div style={{ width: 80, height: 80, borderRadius: "50%", border: "3px solid rgba(59,130,246,0.5)", background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800 }}>
              {s.name?.charAt(0).toUpperCase()}
            </div>
          )}
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 26, letterSpacing: "-0.5px" }}>{s.name}</div>
            <div style={{ color: "#94a3b8", fontSize: 14, marginTop: 4 }}>{s.branch} · {s.program} · Year {s.year} · Section {s.section}</div>
            <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
              <span style={{ background: "rgba(59,130,246,0.2)", border: "1px solid rgba(59,130,246,0.4)", borderRadius: 6, padding: "3px 10px", fontSize: 12, color: "#93c5fd" }}>{s.regNo}</span>
              <span style={{ background: "rgba(16,185,129,0.2)", border: "1px solid rgba(16,185,129,0.4)", borderRadius: 6, padding: "3px 10px", fontSize: 12, color: "#6ee7b7" }}>{s.admissionCategory}</span>
              {s.cgpa > 0 && <span style={{ background: "rgba(245,158,11,0.2)", border: "1px solid rgba(245,158,11,0.4)", borderRadius: 6, padding: "3px 10px", fontSize: 12, color: "#fcd34d" }}>CGPA: {s.cgpa}</span>}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 36, fontWeight: 900, color: "#3b82f6" }}>{achievements.length}</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>Achievements</div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 6, marginBottom: 24, background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: 6, width: "fit-content" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ background: tab === t.id ? "rgba(59,130,246,0.25)" : "none", border: tab === t.id ? "1px solid rgba(59,130,246,0.4)" : "1px solid transparent", borderRadius: 8, padding: "8px 20px", color: tab === t.id ? "#93c5fd" : "#64748b", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 14, transition: "all 0.2s" }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {tab === "profile" && (
          <div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
              <button onClick={() => navigate("/student/edit")} style={{ background: "linear-gradient(135deg, #3b82f6, #1d4ed8)", border: "none", borderRadius: 10, padding: "10px 20px", color: "white", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 14 }}>
                ✏️ Edit Profile
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
              {[
                { title: "Personal Information", items: [["Full Name", s.name], ["Date of Birth", s.dob || "Not set"], ["Gender", s.gender], ["Blood Group", s.blood || "Not set"]] },
                { title: "Contact Details", items: [["Email", s.email], ["Phone", s.phone || "Not set"], ["Address", s.address || "Not set"]] },
                { title: "Academic Information", items: [["Registration No.", s.regNo], ["Program", s.program], ["Branch", s.branch], ["Year / Section", `Year ${s.year} · Section ${s.section}`], ["Admission Category", s.admissionCategory], ["Current CGPA", s.cgpa || "Not set"]] },
              ].map((card, i) => (
                <div key={i} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 22 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16, color: "#e2e8f0" }}>{card.title}</div>
                  {card.items.map(([k, v]) => (
                    <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.05)", fontSize: 14 }}>
                      <span style={{ color: "#64748b" }}>{k}</span>
                      <span style={{ color: "#e2e8f0", fontWeight: 500, maxWidth: "60%", textAlign: "right" }}>{v}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Documents Tab */}
        {tab === "documents" && <DocumentsTab />}

        {/* Achievements Tab */}
        {tab === "achievements" && (
          <div>
            {/* Top bar — Add button + filters */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {["All", ...Object.keys(typeColor)].map(f => (
                  <button key={f} onClick={() => setAchievementFilter(f)}
                    style={{ background: achievementFilter === f ? "rgba(59,130,246,0.25)" : "rgba(255,255,255,0.04)", border: achievementFilter === f ? "1px solid rgba(59,130,246,0.4)" : "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "5px 12px", color: achievementFilter === f ? "#93c5fd" : "#64748b", cursor: "pointer", fontSize: 12, fontWeight: achievementFilter === f ? 600 : 400 }}>
                    {f} {f === "All" ? `(${achievements.length})` : `(${achievements.filter(a => a.type === f).length})`}
                  </button>
                ))}
              </div>
              <button onClick={() => setShowForm(!showForm)} style={{ background: "linear-gradient(135deg, #3b82f6, #1d4ed8)", border: "none", borderRadius: 10, padding: "10px 20px", color: "white", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 14 }}>
                <Plus size={16} /> {showForm ? "Cancel" : "Add Achievement"}
              </button>
            </div>

            {/* Add Achievement Form */}
            {showForm && (
              <div style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.25)", borderRadius: 16, padding: 24, marginBottom: 20 }}>
                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Add New Achievement</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 14 }}>
                  <div>
                    <label style={labelStyle}>Title *</label>
                    <input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Achievement title" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Type *</label>
                    <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} style={selectStyle}>
                      {Object.keys(typeColor).map(t => <option key={t} value={t} style={{ backgroundColor: "#0f172a", color: "white" }}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Academic Year *</label>
                    <select value={formData.year} onChange={e => setFormData({ ...formData, year: e.target.value })} style={selectStyle}>
                      {["2021-22", "2022-23", "2023-24", "2024-25", "2025-26"].map(y => <option key={y} value={y} style={{ backgroundColor: "#0f172a", color: "white" }}>{y}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Semester *</label>
                    <select value={formData.semester} onChange={e => setFormData({ ...formData, semester: e.target.value })} style={selectStyle}>
                      {["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6", "Sem 7", "Sem 8"].map(sem => <option key={sem} value={sem} style={{ backgroundColor: "#0f172a", color: "white" }}>{sem}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Prize / Result</label>
                    <input value={formData.prize} onChange={e => setFormData({ ...formData, prize: e.target.value })} placeholder="e.g. 1st Place, Finalist" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>
                      Certificate / Proof 📎 <span style={{ color: "#64748b", fontSize: 11 }}>(PDF or Image, optional)</span>
                    </label>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={e => setCertificateFile(e.target.files[0])}
                      style={{ ...inputStyle, cursor: "pointer" }}
                    />
                    {certificateFile && (
                      <div style={{ marginTop: 6, fontSize: 12, color: "#94a3b8" }}>
                        Selected: {certificateFile.name} ({(certificateFile.size / 1024 / 1024).toFixed(2)} MB)
                      </div>
                    )}
                  </div>
                </div>
                <div style={{ marginTop: 14 }}>
                  <label style={labelStyle}>Description *</label>
                  <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Describe your achievement..." rows={3} style={{ ...inputStyle, resize: "vertical" }} />
                </div>
                {formError && <div style={{ color: "#f87171", fontSize: 13, marginTop: 10 }}>{formError}</div>}
                <button onClick={handleAddAchievement} disabled={formLoading} style={{ marginTop: 16, background: formLoading ? "#334155" : "linear-gradient(135deg, #3b82f6, #1d4ed8)", border: "none", borderRadius: 10, padding: "11px 28px", color: "white", cursor: formLoading ? "not-allowed" : "pointer", fontWeight: 600, fontSize: 14 }}>
                  {formLoading ? "Submitting..." : "Submit Achievement"}
                </button>
              </div>
            )}

            {/* Achievements List */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {filteredAchievements.length === 0 ? (
                <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 40, textAlign: "center", color: "#64748b" }}>
                  {achievementFilter === "All" ? "No achievements yet! Click Add Achievement to add one." : `No ${achievementFilter} achievements found!`}
                </div>
              ) : (
                filteredAchievements.map((a) => (
                  <div key={a._id} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: "18px 22px", display: "flex", gap: 18, alignItems: "flex-start" }}>
                    <div style={{ background: (typeColor[a.type] || "#3b82f6") + "22", border: `1px solid ${(typeColor[a.type] || "#3b82f6")}44`, borderRadius: 10, padding: 10, color: typeColor[a.type] || "#3b82f6", flexShrink: 0 }}>
                      {typeIcon[a.type] || <Award size={14}/>}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{a.title}</div>
                      <div style={{ color: "#94a3b8", fontSize: 13, marginBottom: 8, lineHeight: 1.5 }}>{a.description}</div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ background: (typeColor[a.type] || "#3b82f6") + "22", color: typeColor[a.type] || "#3b82f6", border: `1px solid ${(typeColor[a.type] || "#3b82f6")}44`, borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>{a.type}</span>
                        <span style={{ background: "rgba(255,255,255,0.06)", color: "#94a3b8", borderRadius: 6, padding: "2px 10px", fontSize: 11 }}>{a.year} · {a.semester}</span>
                        {a.prize && <span style={{ background: "rgba(245,158,11,0.15)", color: "#fcd34d", border: "1px solid rgba(245,158,11,0.3)", borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>🏆 {a.prize}</span>}
                        <span style={{ background: a.status === "Verified" ? "rgba(16,185,129,0.15)" : a.status === "Rejected" ? "rgba(239,68,68,0.15)" : "rgba(245,158,11,0.15)", color: a.status === "Verified" ? "#6ee7b7" : a.status === "Rejected" ? "#f87171" : "#fcd34d", borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>
                          {a.status === "Verified" ? "✅" : a.status === "Rejected" ? "❌" : "⏳"} {a.status}
                        </span>
                        {a.certificate && (
                          <a href={a.certificate} target="_blank" rel="noreferrer" style={{ background: "rgba(139,92,246,0.15)", color: "#a78bfa", border: "1px solid rgba(139,92,246,0.3)", borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 600, textDecoration: "none", display: "flex", alignItems: "center", gap: 4 }}>
                            <ExternalLink size={10} /> Certificate
                          </a>
                        )}
                      </div>
                      {a.adminComment && (
                        <div style={{ marginTop: 8, fontSize: 12, color: "#64748b", fontStyle: "italic" }}>
                          Admin: {a.adminComment}
                        </div>
                      )}
                    </div>
                    {a.status !== "Verified" && (
                      <button onClick={() => handleDelete(a._id)} style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                        <XCircle size={12} /> Delete
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}