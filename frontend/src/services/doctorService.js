
import api from "./api";

// =====================================
// GET ALL DOCTORS
// =====================================

export const getAllDoctors = async (params = {}) => {
  const response = await api.get("/doctors", { params });
  return response.data;
};

// =====================================
// GET DOCTOR BY ID
// =====================================

export const getDoctorById = async (doctorId) => {
  const response = await api.get(`/doctors/${doctorId}`);
  return response.data;
};

// =====================================
// ADD NEW DOCTOR
// =====================================

export const addDoctor = async (doctorData) => {
  const response = await api.post("/doctors", doctorData);
  return response.data;
};

// =====================================
// UPDATE DOCTOR
// =====================================

export const updateDoctor = async (doctorId, doctorData) => {
  const response = await api.put(
    `/doctors/${doctorId}`,
    doctorData
  );

  return response.data;
};

// =====================================
// DELETE DOCTOR
// =====================================

export const deleteDoctor = async (doctorId) => {
  const response = await api.delete(`/doctors/${doctorId}`);
  return response.data;
};

// =====================================
// SEARCH DOCTORS
// =====================================

export const searchDoctors = async (searchTerm) => {
  const response = await api.get("/doctors/search", {
    params: {
      search: searchTerm,
    },
  });

  return response.data;
};

// =====================================
// GET DOCTORS BY CLINIC
// =====================================

export const getDoctorsByClinic = async (clinicId) => {
  const response = await api.get(`/doctors/clinic/${clinicId}`);
  return response.data;
};

// =====================================
// GET AVAILABLE DOCTORS
// =====================================

export const getAvailableDoctors = async () => {
  const response = await api.get("/doctors/available");
  return response.data;
};

