
import api from "./api";

// =====================================
// GET ALL APPOINTMENTS
// =====================================

export const getAllAppointments = async (params = {}) => {
  const response = await api.get("/appointments", { params });
  return response.data;
};

// =====================================
// GET APPOINTMENT BY ID
// =====================================

export const getAppointmentById = async (appointmentId) => {
  const response = await api.get(
    `/appointments/${appointmentId}`
  );

  return response.data;
};

// =====================================
// BOOK NEW APPOINTMENT
// =====================================

export const bookAppointment = async (appointmentData) => {
  const response = await api.post(
    "/appointments",
    appointmentData
  );

  return response.data;
};

// =====================================
// UPDATE APPOINTMENT
// =====================================

export const updateAppointment = async (
  appointmentId,
  appointmentData
) => {
  const response = await api.put(
    `/appointments/${appointmentId}`,
    appointmentData
  );

  return response.data;
};

// =====================================
// CANCEL APPOINTMENT
// =====================================

export const cancelAppointment = async (appointmentId) => {
  const response = await api.patch(
    `/appointments/${appointmentId}/cancel`
  );

  return response.data;
};

// =====================================
// GET MY APPOINTMENTS
// =====================================

export const getMyAppointments = async (params = {}) => {
  const response = await api.get(
    "/appointments/my-appointments",
    { params }
  );

  return response.data;
};

// =====================================
// GET DOCTOR APPOINTMENTS
// =====================================

export const getDoctorAppointments = async (
  doctorId,
  params = {}
) => {
  const response = await api.get(
    doctorId ? `/appointments/doctor/${doctorId}` : "/appointments/my-appointments",
    { params }
  );

  return response.data;
};

// =====================================
// GET APPOINTMENTS BY DATE
// =====================================

export const getAppointmentsByDate = async (date) => {
  const response = await api.get("/appointments/date", {
    params: { date },
  });

  return response.data;
};

