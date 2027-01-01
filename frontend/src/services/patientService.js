
import api from "./api";

// =====================================
// GET ALL PATIENTS
// =====================================

export const getAllPatients = async (params = {}) => {
  const response = await api.get("/patients", { params });
  return response.data;
};

// =====================================
// GET PATIENT BY ID
// =====================================

export const getPatientById = async (patientId) => {
  const response = await api.get(`/patients/${patientId}`);
  return response.data;
};

// =====================================
// REGISTER NEW PATIENT
// =====================================

export const registerPatient = async (patientData) => {
  const response = await api.post("/patients", patientData);
  return response.data;
};

// =====================================
// UPDATE PATIENT
// =====================================

export const updatePatient = async (patientId, patientData) => {
  const response = await api.put(
    `/patients/${patientId}`,
    patientData
  );

  return response.data;
};

// =====================================
// DELETE PATIENT
// =====================================

export const deletePatient = async (patientId) => {
  const response = await api.delete(`/patients/${patientId}`);
  return response.data;
};

// =====================================
// SEARCH PATIENTS
// =====================================

export const searchPatients = async (searchTerm) => {
  const response = await api.get("/patients/search", {
    params: {
      search: searchTerm,
    },
  });

  return response.data;
};

// =====================================
// GET LOGGED-IN PATIENT PROFILE
// =====================================

export const getMyPatientProfile = async () => {
  const response = await api.get("/patients/profile/me");
  return response.data;
};

// =====================================
// UPDATE LOGGED-IN PATIENT PROFILE
// =====================================

export const updateMyPatientProfile = async (patientData) => {
  const response = await api.put(
    "/patients/profile/me",
    patientData
  );

  return response.data;
};

