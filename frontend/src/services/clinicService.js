
import api from "./api";

// =====================================
// GET ALL CLINICS
// =====================================

export const getAllClinics = async (params = {}) => {
  const response = await api.get("/clinics", { params });
  return response.data;
};

// =====================================
// GET CLINIC BY ID
// =====================================

export const getClinicById = async (clinicId) => {
  const response = await api.get(`/clinics/${clinicId}`);
  return response.data;
};

// =====================================
// ADD NEW CLINIC
// =====================================

export const addClinic = async (clinicData) => {
  const response = await api.post("/clinics", clinicData);
  return response.data;
};

// =====================================
// UPDATE CLINIC
// =====================================

export const updateClinic = async (clinicId, clinicData) => {
  const response = await api.put(
    `/clinics/${clinicId}`,
    clinicData
  );

  return response.data;
};

// =====================================
// DELETE CLINIC
// =====================================

export const deleteClinic = async (clinicId) => {
  const response = await api.delete(`/clinics/${clinicId}`);
  return response.data;
};

// =====================================
// SEARCH CLINICS
// =====================================

export const searchClinics = async (searchTerm) => {
  const response = await api.get("/clinics/search", {
    params: {
      search: searchTerm,
    },
  });

  return response.data;
};

// =====================================
// UPDATE CLINIC TIMINGS
// =====================================

export const updateClinicTimings = async (
  clinicId,
  timingData
) => {
  const response = await api.put(
    `/clinics/${clinicId}/timings`,
    timingData
  );

  return response.data;
};

