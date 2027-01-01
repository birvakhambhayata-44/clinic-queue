
import api from "./api";

// =====================================
// USER LOGIN
// =====================================

export const loginUser = async (userData) => {
  const response = await api.post("/auth/login", userData);
  return response.data;
};

// =====================================
// USER REGISTRATION
// =====================================

export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

// =====================================
// USER LOGOUT
// =====================================

export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

// =====================================
// GET LOGGED-IN USER
// =====================================

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

// =====================================
// FORGOT PASSWORD
// =====================================

export const forgotPassword = async (email) => {
  const response = await api.post("/auth/forgot-password", {
    email,
  });

  return response.data;
};

// =====================================
// RESET PASSWORD
// =====================================

export const resetPassword = async (token, password) => {
  const response = await api.post(`/auth/reset-password/${token}`, {
    password,
  });

  return response.data;
};

// =====================================
// CHANGE PASSWORD
// =====================================

export const changePassword = async (passwordData) => {
  const response = await api.put(
    "/auth/change-password",
    passwordData
  );

  return response.data;
};
