import { createContext, useContext, useState, useEffect, useCallback } from "react";
import axios from "axios";

const AuthContext = createContext(null);
const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("ironforge_token"));
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ironforge_user")); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
    setLoading(false);
  }, [token]);

  const login = async (username, password) => {
    const res = await axios.post(`${API}/auth/login`, { username, password });
    const { token: newToken, username: name, role } = res.data;
    localStorage.setItem("ironforge_token", newToken);
    localStorage.setItem("ironforge_user", JSON.stringify({ username: name, role }));
    setToken(newToken);
    setUser({ username: name, role });
    axios.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem("ironforge_token");
    localStorage.removeItem("ironforge_user");
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common["Authorization"];
  };

  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider value={{ token, user, login, logout, isAuthenticated, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};
