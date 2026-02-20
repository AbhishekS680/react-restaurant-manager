import { createContext, useState, useEffect } from "react";
import axios from "axios";

// Create the context
export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 1. Check if user is logged in when the app loads
  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        // We use 'credentials: true' to send the session cookie to the server
        const response = await axios.get("http://localhost:3000/session", {
          withCredentials: true 
        });

        if (response.data.loggedin) {
          setUser({ 
            username: response.data.username, 
            id: response.data.userID 
          });
        }
      } catch (err) {
        console.error("Session check failed:", err);
      } finally {
        setLoading(false);
      }
    };

    checkLoginStatus();
  }, []);

  // 2. Login Function (Call this from your Login Page)
  const login = async (username, password) => {
    try {
      const response = await axios.post(
        "http://localhost:3000/login",
        { username, password },
        { withCredentials: true }
      );
      
      if (response.data.success) {
        setUser({ username, id: response.data.userID });
        return { success: true };
      }
    } catch (error) {
      return { success: false, error: error.response?.data?.error || "Login failed" };
    }
  };

  // 3. Logout Function
  const logout = async () => {
    try {
      await axios.post("http://localhost:3000/logout", {}, { withCredentials: true });
      setUser(null);
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};