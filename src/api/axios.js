import axios from "axios";

const API = axios.create({
  baseURL: "https://student-backend-09o3.onrender.com/api",
});

// Automatically add token to every request
API.interceptors.request.use((req) => {
  const student = localStorage.getItem("studentInfo");
  const admin = localStorage.getItem("adminInfo");
  
  if (student) {
    req.headers.Authorization = `Bearer ${JSON.parse(student).token}`;
  } else if (admin) {
    req.headers.Authorization = `Bearer ${JSON.parse(admin).token}`;
  }
  return req;
});

// ─── Auth ──────────────────────────────────────────
export const registerStudent = (data) => API.post("/auth/register", data);
export const loginStudent = (data) => API.post("/auth/login", data);
export const loginAdmin = (data) => API.post("/auth/admin/login", data);
export const getMyProfile = () => API.get("/auth/me");

// ─── Students ──────────────────────────────────────
export const updateProfile = (data) => API.put("/students/profile", data);
export const getAllStudents = () => API.get("/students");
export const getStudentByRegNo = (regNo) => API.get(`/students/${regNo}`);

// ─── Achievements ──────────────────────────────────
export const addAchievement = (data) => API.post("/achievements", data);
export const getMyAchievements = () => API.get("/achievements/my");
export const getAllAchievements = () => API.get("/achievements/all");
export const getPendingAchievements = () => API.get("/achievements/pending");
export const verifyAchievement = (id, data) => API.put(`/achievements/${id}/verify`, data);
export const deleteAchievement = (id) => API.delete(`/achievements/${id}`);

// ─── Documents ─────────────────────────────────────
export const getMyDocuments = () => API.get("/documents/my");
export const uploadDocument = (formData) => API.post("/documents/upload", formData, {
  headers: { "Content-Type": "multipart/form-data" },
});
export const deleteDocument = (id) => API.delete(`/documents/${id}`);
export const getAllDocuments = () => API.get("/documents/all");
export const verifyDocument = (id, data) => API.put(`/documents/${id}/verify`, data);
export const uploadProfilePhoto = (formData) => API.post("/students/photo", formData, {
  headers: { "Content-Type": "multipart/form-data" },
});
export default API;