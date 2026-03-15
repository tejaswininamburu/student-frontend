import { createContext, useContext, useState } from "react";
import axios from "axios";
import {
  loginStudent,
  loginAdmin,
  getMyProfile,
  getAllStudents,
  getStudentByRegNo,
  getMyAchievements,
} from "../api/axios";

const AppContext = createContext();

export function AppProvider({ children }) {
  const [currentStudent, setCurrentStudent] = useState(null);
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [adminInfo, setAdminInfo] = useState(null);
  const [searchError, setSearchError] = useState("");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Student login
 const loginStudentHandler = async (email, password) => {
    try {
      setLoading(true);
      const { data } = await loginStudent({ email, password });
      localStorage.setItem("studentInfo", JSON.stringify(data));
      
      // Fetch full profile after login
      const token = data.token;
      const profileRes = await axios.get("https://student-backend-09o3.onrender.com/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const fullProfile = { ...profileRes.data, token };
      localStorage.setItem("studentInfo", JSON.stringify(fullProfile));
      setCurrentStudent(fullProfile);
      setLoading(false);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
      setLoading(false);
      return false;
    }
  };

  // Admin login
  const loginAdminHandler = async (email, password) => {
    try {
      setLoading(true);
      const { data } = await loginAdmin({ email, password });
      localStorage.setItem("adminInfo", JSON.stringify(data));
      setAdminInfo(data);
      setAdminLoggedIn(true);
      setLoading(false);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Admin login failed");
      setLoading(false);
      return false;
    }
  };

  // Search student by regNo
  const searchStudent = async (regNo) => {
    try {
      setLoading(true);
      const { data } = await getStudentByRegNo(regNo);
      setCurrentStudent(data);
      setSearchError("");
      setLoading(false);
      return true;
    } catch (err) {
      setSearchError("No student found with this registration number.");
      setLoading(false);
      return false;
    }
  };

  // Get all students for admin
  const fetchAllStudents = async () => {
    try {
      setLoading(true);
      const { data } = await getAllStudents();
      setStudents(data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch students");
      setLoading(false);
    }
  };

  // Logout student
  const logoutStudent = () => {
    localStorage.removeItem("studentInfo");
    setCurrentStudent(null);
  };

  // Logout admin
  const logoutAdmin = () => {
    localStorage.removeItem("adminInfo");
    setAdminInfo(null);
    setAdminLoggedIn(false);
  };

  return (
    <AppContext.Provider value={{
      currentStudent,
      setCurrentStudent,
      adminLoggedIn,
      setAdminLoggedIn,
      adminInfo,
      searchStudent,
      searchError,
      students,
      fetchAllStudents,
      loginStudentHandler,
      loginAdminHandler,
      logoutStudent,
      logoutAdmin,
      loading,
      error,
      setError,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);