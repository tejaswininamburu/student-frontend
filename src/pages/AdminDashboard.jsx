import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Users, LogOut, Eye, Award, FileText, CheckCircle, Clock, XCircle, Shield, Upload } from "lucide-react";
import { useApp } from "../context/AppContext";
import { getPendingAchievements, verifyAchievement, getAllDocuments, verifyDocument } from "../api/axios";
import axios from "axios";

export default function AdminDashboard() {
  const { students, adminLoggedIn, logoutAdmin, fetchAllStudents, setCurrentStudent, loading } = useApp();
  const [query, setQuery] = useState("");
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [pendingAchievements, setPendingAchievements] = useState([]);
  const [allDocuments, setAllDocuments] = useState([]);
  const [tab, setTab] = useState("students");
  const [docFilter, setDocFilter] = useState("All");

  // Admin upload states
  const [uploadRegNo, setUploadRegNo] = useState("");
  const [uploadType, setUploadType] = useState("Aadhaar Card");
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadComment, setUploadComment] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");
  const [rejectComment, setRejectComment] = useState("");
  const [rejectingId, setRejectingId] = useState(null);

  const navigate = useNavigate();

  const documentTypes = [
    "Aadhaar Card", "PAN Card", "Mark Memo (10th)", "Mark Memo (12th)",
    "Mark Memo (Diploma)", "Voter ID", "APAAR / ABC ID",
    "Transfer Certificate", "Migration Certificate", "Income Certificate",
    "Caste Certificate", "Residence Certificate", "Achievement Certificate",
    "Internship Certificate", "Research Publication", "Other",
  ];

  useEffect(() => {
    if (!adminLoggedIn) { navigate("/admin"); return; }
    fetchAllStudents();
    fetchPending();
    fetchDocuments();
  }, [adminLoggedIn]);

  useEffect(() => {
    setFilteredStudents(students);
  }, [students]);

  const fetchPending = async () => {
    try {
      const { data } = await getPendingAchievements();
      setPendingAchievements(data);
    } catch (err) { console.log(err); }
  };

  const fetchDocuments = async () => {
    try {
      const { data } = await getAllDocuments();
      setAllDocuments(data);
    } catch (err) { console.log(err); }
  };

  const handleSearch = () => {
    if (!query.trim()) { setFilteredStudents(students); return; }
    const filtered = students.filter(s =>
      s.regNo.toLowerCase().includes(query.toLowerCase()) ||
      s.name.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredStudents(filtered);
  };

  const handleVerifyAchievement = async (id, status) => {
    try {
      await verifyAchievement(id, {
        status,
        adminComment: status === "Verified" ? "Achievement verified!" : "Achievement rejected.",
      });
      fetchPending();
    } catch (err) { console.log(err); }
  };

  const handleVerifyDocument = async (id, status, comment) => {
    try {
      await verifyDocument(id, {
        status,
        adminComment: comment || (status === "Verified" ? "Document verified!" : "Document rejected."),
      });
      setRejectingId(null);
      setRejectComment("");
      fetchDocuments();
    } catch (err) { console.log(err); }
  };

  const handleAdminUpload = async () => {
    setUploadError(""); setUploadSuccess("");
    if (!uploadRegNo.trim()) { setUploadError("Please enter registration number!"); return; }
    if (!uploadFile) { setUploadError("Please select a file!"); return; }
    try {
      setUploading(true);
      const adminInfo = JSON.parse(localStorage.getItem("adminInfo"));
      const formData = new FormData();
      formData.append("file", uploadFile);
      formData.append("type", uploadType);
      formData.append("regNo", uploadRegNo.toUpperCase());
      await axios.post("https://student-backend-09o3.onrender.com/api/documents/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${adminInfo.token}`,
        },
      });
      setUploadSuccess(`✅ Document uploaded successfully for ${uploadRegNo.toUpperCase()}!`);
      setUploadFile(null);
      setUploadRegNo("");
      fetchDocuments();
      setUploading(false);
    } catch (err) {
      setUploadError(err.response?.data?.message || "Upload failed");
      setUploading(false);
    }
  };

  const viewStudent = (s) => { setCurrentStudent(s); navigate("/student"); };

  const filteredDocs = docFilter === "All" ? allDocuments :
    allDocuments.filter(d => d.status === docFilter);

  const selectStyle = {
    backgroundColor: "#0f172a",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 10,
    padding: "10px 14px",
    color: "white",
    fontSize: 14,
    outline: "none",
    cursor: "pointer",
    width: "100%",
  };

  const tabs = [
    { id: "students", label: "All Students", icon: <Users size={16} /> },
    { id: "documents", label: `Documents ${allDocuments.filter(d => d.status === "Pending").length > 0 ? `(${allDocuments.filter(d => d.status === "Pending").length})` : ""}`, icon: <FileText size={16} /> },
    { id: "pending", label: `Achievements ${pendingAchievements.length > 0 ? `(${pendingAchievements.length})` : ""}`, icon: <Clock size={16} /> },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", color: "white", fontFamily: "'Segoe UI', sans-serif" }}>
      <style>{`select option { background-color: #0f172a !important; color: white !important; }`}</style>

      {/* Header */}
      <header style={{ background: "rgba(255,255,255,0.03)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "16px 30px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Shield size={20} color="#a78bfa" />
          <div style={{ fontWeight: 800, fontSize: 18 }}>Admin Dashboard</div>
        </div>
        <button onClick={() => { logoutAdmin(); navigate("/"); }} style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", borderRadius: 8, padding: "7px 16px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
          <LogOut size={14} /> Logout
        </button>
      </header>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "30px 20px" }}>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 30 }}>
          {[
            { label: "Total Students", value: students.length, icon: <Users size={20} />, color: "#3b82f6" },
            { label: "Total Documents", value: allDocuments.length, icon: <FileText size={20} />, color: "#10b981" },
            { label: "Pending Documents", value: allDocuments.filter(d => d.status === "Pending").length, icon: <Clock size={20} />, color: "#f59e0b" },
            { label: "Pending Achievements", value: pendingAchievements.length, icon: <Award size={20} />, color: "#ef4444" },
          ].map((stat, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 20, display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ background: stat.color + "22", borderRadius: 10, padding: 10, color: stat.color }}>{stat.icon}</div>
              <div>
                <div style={{ fontSize: 26, fontWeight: 800 }}>{stat.value}</div>
                <div style={{ fontSize: 12, color: "#64748b" }}>{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 6, marginBottom: 24, background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: 6, width: "fit-content" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ background: tab === t.id ? "rgba(59,130,246,0.25)" : "none", border: tab === t.id ? "1px solid rgba(59,130,246,0.4)" : "1px solid transparent", borderRadius: 8, padding: "8px 20px", color: tab === t.id ? "#93c5fd" : "#64748b", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 14, transition: "all 0.2s" }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Students Tab */}
        {tab === "students" && (
          <>
            <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 20, marginBottom: 24 }}>
              <div style={{ display: "flex", gap: 10 }}>
                <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSearch()}
                  placeholder="Search by name or registration number..."
                  style={{ flex: 1, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10, padding: "11px 16px", color: "white", fontSize: 14, outline: "none" }} />
                <button onClick={handleSearch} style={{ background: "linear-gradient(135deg, #3b82f6, #1d4ed8)", border: "none", borderRadius: 10, padding: "11px 22px", color: "white", cursor: "pointer", fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
                  <Search size={16} /> Search
                </button>
              </div>
            </div>

            <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)", fontWeight: 700, fontSize: 15 }}>
                All Students ({filteredStudents.length})
              </div>
              {loading ? (
                <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>Loading students...</div>
              ) : filteredStudents.length === 0 ? (
                <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>No students found</div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                        {["Reg. No.", "Name", "Branch", "Year", "CGPA", "Actions"].map(h => (
                          <th key={h} style={{ padding: "10px 16px", color: "#64748b", fontWeight: 600, textAlign: "left", whiteSpace: "nowrap" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map(s => (
                        <tr key={s._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
                          onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}
                          onMouseLeave={e => e.currentTarget.style.background = "none"}>
                          <td style={{ padding: "12px 16px", color: "#93c5fd", fontWeight: 600 }}>{s.regNo}</td>
                          <td style={{ padding: "12px 16px" }}>{s.name}</td>
                          <td style={{ padding: "12px 16px", color: "#94a3b8" }}>{s.branch}</td>
                          <td style={{ padding: "12px 16px" }}>Year {s.year}</td>
                          <td style={{ padding: "12px 16px" }}>
                            <span style={{ background: "rgba(16,185,129,0.15)", color: "#6ee7b7", borderRadius: 6, padding: "2px 8px" }}>{s.cgpa || "N/A"}</span>
                          </td>
                          <td style={{ padding: "12px 16px" }}>
                            <button onClick={() => viewStudent(s)} style={{ background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.3)", color: "#93c5fd", borderRadius: 7, padding: "5px 14px", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}>
                              <Eye size={12} /> View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* Documents Tab */}
        {tab === "documents" && (
          <div>

            {/* Admin Upload Section */}
            <div style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.25)", borderRadius: 16, padding: 24, marginBottom: 24 }}>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4, display: "flex", alignItems: "center", gap: 8 }}>
                <Upload size={18} color="#a78bfa" /> Upload Document for Student
              </div>
              <div style={{ fontSize: 13, color: "#64748b", marginBottom: 16 }}>Admin uploaded documents are automatically verified</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                <div>
                  <label style={{ fontSize: 13, color: "#94a3b8", display: "block", marginBottom: 6 }}>Student Registration Number</label>
                  <input value={uploadRegNo} onChange={e => setUploadRegNo(e.target.value)} placeholder="e.g. 22BCS001"
                    style={{ width: "100%", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10, padding: "10px 14px", color: "white", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
                </div>
                <div>
                  <label style={{ fontSize: 13, color: "#94a3b8", display: "block", marginBottom: 6 }}>Document Type</label>
                  <select value={uploadType} onChange={e => setUploadType(e.target.value)} style={selectStyle}>
                    {documentTypes.map(t => <option key={t} value={t} style={{ backgroundColor: "#0f172a", color: "white" }}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 13, color: "#94a3b8", display: "block", marginBottom: 6 }}>Select File (PDF or Image)</label>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e => setUploadFile(e.target.files[0])}
                    style={{ width: "100%", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10, padding: "10px 14px", color: "white", fontSize: 14, outline: "none", boxSizing: "border-box", cursor: "pointer" }} />
                </div>
              </div>
              {uploadFile && <div style={{ marginTop: 8, fontSize: 13, color: "#94a3b8" }}>Selected: {uploadFile.name} ({(uploadFile.size / 1024 / 1024).toFixed(2)} MB)</div>}
              {uploadError && <div style={{ color: "#f87171", fontSize: 13, marginTop: 10 }}>{uploadError}</div>}
              {uploadSuccess && <div style={{ color: "#6ee7b7", fontSize: 13, marginTop: 10 }}>{uploadSuccess}</div>}
              <button onClick={handleAdminUpload} disabled={uploading}
                style={{ marginTop: 16, background: uploading ? "#334155" : "linear-gradient(135deg, #7c3aed, #4f46e5)", border: "none", borderRadius: 10, padding: "11px 28px", color: "white", cursor: uploading ? "not-allowed" : "pointer", fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
                <Upload size={16} /> {uploading ? "Uploading..." : "Upload for Student"}
              </button>
            </div>

            {/* Filter Buttons */}
            <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
              {["All", "Pending", "Verified", "Rejected"].map(f => (
                <button key={f} onClick={() => setDocFilter(f)}
                  style={{ background: docFilter === f ? "rgba(59,130,246,0.25)" : "rgba(255,255,255,0.04)", border: docFilter === f ? "1px solid rgba(59,130,246,0.4)" : "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "6px 16px", color: docFilter === f ? "#93c5fd" : "#94a3b8", cursor: "pointer", fontSize: 13, fontWeight: docFilter === f ? 600 : 400 }}>
                  {f} ({f === "All" ? allDocuments.length : allDocuments.filter(d => d.status === f).length})
                </button>
              ))}
            </div>

            {/* Documents List */}
            {filteredDocs.length === 0 ? (
              <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 40, textAlign: "center", color: "#64748b" }}>
                No documents found!
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {filteredDocs.map(doc => (
                  <div key={doc._id} style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${doc.status === "Verified" ? "rgba(16,185,129,0.25)" : doc.status === "Rejected" ? "rgba(239,68,68,0.25)" : "rgba(245,158,11,0.25)"}`, borderRadius: 14, padding: "18px 22px" }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>

                      {/* Icon */}
                      <div style={{ background: doc.status === "Verified" ? "rgba(16,185,129,0.15)" : doc.status === "Rejected" ? "rgba(239,68,68,0.15)" : "rgba(245,158,11,0.15)", borderRadius: 10, padding: 12, flexShrink: 0 }}>
                        <FileText size={24} color={doc.status === "Verified" ? "#10b981" : doc.status === "Rejected" ? "#ef4444" : "#f59e0b"} />
                      </div>

                      {/* Info */}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{doc.type}</div>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                          <span style={{ background: "rgba(139,92,246,0.2)", color: "#a78bfa", borderRadius: 6, padding: "2px 10px", fontSize: 11 }}>
                            {doc.student?.name} · {doc.regNo}
                          </span>
                          <span style={{ background: "rgba(255,255,255,0.06)", color: "#94a3b8", borderRadius: 6, padding: "2px 10px", fontSize: 11 }}>
                            {new Date(doc.createdAt).toLocaleDateString()}
                          </span>
                          <span style={{ background: doc.status === "Verified" ? "rgba(16,185,129,0.15)" : doc.status === "Rejected" ? "rgba(239,68,68,0.15)" : "rgba(245,158,11,0.15)", color: doc.status === "Verified" ? "#6ee7b7" : doc.status === "Rejected" ? "#f87171" : "#fcd34d", borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>
                            {doc.status === "Verified" ? "✅ Verified" : doc.status === "Rejected" ? "❌ Rejected" : "⏳ Pending"}
                          </span>
                        </div>
                        {doc.adminComment && (
                          <div style={{ fontSize: 12, color: "#64748b", fontStyle: "italic" }}>
                            Comment: {doc.adminComment}
                          </div>
                        )}

                        {/* Reject with comment box */}
                        {rejectingId === doc._id && (
                          <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                            <input
                              value={rejectComment}
                              onChange={e => setRejectComment(e.target.value)}
                              placeholder="Reason for rejection..."
                              style={{ flex: 1, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "8px 12px", color: "white", fontSize: 13, outline: "none" }}
                            />
                            <button onClick={() => handleVerifyDocument(doc._id, "Rejected", rejectComment)}
                              style={{ background: "rgba(239,68,68,0.2)", border: "1px solid rgba(239,68,68,0.4)", color: "#f87171", borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>
                              Confirm Reject
                            </button>
                            <button onClick={() => setRejectingId(null)}
                              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#64748b", borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontSize: 12 }}>
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div style={{ display: "flex", gap: 8, flexShrink: 0, flexWrap: "wrap" }}>
                        <a href={doc.fileUrl} target="_blank" rel="noreferrer"
                          style={{ background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.3)", color: "#93c5fd", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 12, textDecoration: "none", display: "flex", alignItems: "center", gap: 5 }}>
                          <Eye size={12} /> View
                        </a>
                        {doc.status !== "Verified" && (
                          <button onClick={() => handleVerifyDocument(doc._id, "Verified", "Document verified!")}
                            style={{ background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)", color: "#6ee7b7", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}>
                            <CheckCircle size={12} /> Verify
                          </button>
                        )}
                        {doc.status !== "Rejected" && (
                          <button onClick={() => setRejectingId(doc._id)}
                            style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}>
                            <XCircle size={12} /> Reject
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Pending Achievements Tab */}
        {tab === "pending" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {pendingAchievements.length === 0 ? (
              <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 40, textAlign: "center", color: "#64748b" }}>
                No pending achievements! ✅
              </div>
            ) : (
              pendingAchievements.map(a => (
                <div key={a._id} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(245,158,11,0.25)", borderRadius: 14, padding: "18px 22px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{a.title}</div>
                      <div style={{ color: "#94a3b8", fontSize: 13, marginBottom: 8 }}>{a.description}</div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ background: "rgba(59,130,246,0.2)", color: "#93c5fd", borderRadius: 6, padding: "2px 10px", fontSize: 11 }}>{a.type}</span>
                        <span style={{ background: "rgba(255,255,255,0.06)", color: "#94a3b8", borderRadius: 6, padding: "2px 10px", fontSize: 11 }}>{a.year} · {a.semester}</span>
                        <span style={{ background: "rgba(139,92,246,0.2)", color: "#a78bfa", borderRadius: 6, padding: "2px 10px", fontSize: 11 }}>
                          {a.student?.name} · {a.regNo}
                        </span>
                        {a.prize && <span style={{ background: "rgba(245,158,11,0.15)", color: "#fcd34d", borderRadius: 6, padding: "2px 10px", fontSize: 11 }}>🏆 {a.prize}</span>}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => handleVerifyAchievement(a._id, "Verified")}
                        style={{ background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)", color: "#6ee7b7", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
                        <CheckCircle size={14} /> Verify
                      </button>
                      <button onClick={() => handleVerifyAchievement(a._id, "Rejected")}
                        style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 5 }}>
                        <XCircle size={14} /> Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

      </div>
    </div>
  );
}