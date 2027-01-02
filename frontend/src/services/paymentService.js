
import api from "./api";

// =====================================
// COLLECT APPOINTMENT PAYMENT
// =====================================

export const collectPayment = async (paymentData) => {
  const response = await api.post("/payments/collect", {
    appointmentid: paymentData.appointmentId || paymentData.appointmentid,
    paymentmethod: paymentData.paymentMethod || paymentData.paymentmethod,
  });
  return response.data;
};

// =====================================
// GET ALL PAYMENTS
// =====================================

export const getAllPayments = async (params = {}) => {
  const response = await api.get("/payments", { params });
  return response.data;
};

// =====================================
// GET PAYMENT BY ID
// =====================================

export const getPaymentById = async (paymentId) => {
  const response = await api.get(`/payments/${paymentId}`);
  return response.data;
};

// =====================================
// GET PATIENT PAYMENT HISTORY
// =====================================

export const getMyPaymentHistory = async (params = {}) => {
  const response = await api.get(
    "/payments/my-payments",
    { params }
  );

  return response.data;
};

// =====================================
// GET PAYMENTS BY APPOINTMENT
// =====================================

export const getPaymentsByAppointment = async (
  appointmentId
) => {
  const response = await api.get(
    `/payments/appointment/${appointmentId}`
  );

  return response.data;
};

// =====================================
// UPDATE PAYMENT STATUS
// =====================================

export const updatePaymentStatus = async (
  paymentId,
  paymentStatus
) => {
  const response = await api.patch(
    `/payments/${paymentId}/status`,
    { paymentStatus }
  );

  return response.data;
};

// =====================================
// GET PAYMENT HISTORY BY DATE
// =====================================

export const getPaymentsByDate = async (date) => {
  const response = await api.get("/payments/date", {
    params: { date },
  });

  return response.data;
};

