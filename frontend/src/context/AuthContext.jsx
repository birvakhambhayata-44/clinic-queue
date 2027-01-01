
import { createContext, useState, useEffect } from "react";
import axios from "axios";

export const AuthContext = createContext();

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  // Get logged-in user details
  const getCurrentUser = async (authToken) => {
    const response = await axios.get(`${API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    const responseData = response.data;

    return (
      responseData.user ||
      responseData.data?.user ||
      responseData.data ||
      responseData
    );
  };

  // Restore login session
  useEffect(() => {
    const verifyUser = async () => {
      const savedToken = localStorage.getItem("token");

      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const userData = await getCurrentUser(savedToken);

        setToken(savedToken);
        setUser(userData);
      } catch (error) {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  // Login
  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
      });

      const responseData = response.data;

      const authToken =
        responseData.token || responseData.data?.token;

      if (!authToken) {
        throw new Error("Authentication token not received.");
      }

      localStorage.setItem("token", authToken);
      setToken(authToken);

      let userData =
        responseData.user || responseData.data?.user;

      if (!userData) {
        userData = await getCurrentUser(authToken);
      }

      setUser(userData);

      return {
        success: true,
        user: userData,
      };
    } catch (error) {
      localStorage.removeItem("token");
      setToken(null);
      setUser(null);

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Login failed. Please try again."
      );
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  // Authentication status
  const isAuthenticated = !!token && !!user;

  // Current user role
  const role = user?.role || null;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        loading,
        isAuthenticated,
        login,
        logout,
        getCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
