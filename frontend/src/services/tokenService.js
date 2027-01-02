
import api from "./api";

// =====================================
// GENERATE PATIENT TOKEN
// =====================================

export const generateToken = async (appointmentId) => {
  const response = await api.post("/tokens/generate", {
    appointmentid: appointmentId,
  });

  return response.data;
};

// =====================================
// GET ALL TOKENS
// =====================================

export const getAllTokens = async (params = {}) => {
  const response = await api.get("/tokens", { params });
  return response.data;
};

// =====================================
// GET TOKEN BY ID
// =====================================

export const getTokenById = async (tokenId) => {
  const response = await api.get(`/tokens/${tokenId}`);
  return response.data;
};

// =====================================
// GET MY TOKEN
// =====================================

export const getMyToken = async (params = {}) => {
  const response = await api.get("/tokens/my-token", {
    params,
  });

  return response.data;
};

// =====================================
// GET DOCTOR QUEUE
// =====================================

export const getDoctorQueue = async (doctorId, date) => {
  const response = await api.get("/tokens/queue", {
    params: {
      doctorId,
      date,
    },
  });

  return response.data;
};

// =====================================
// GET QUEUE BY DATE
// =====================================

export const getQueueByDate = async (date) => {
  const response = await api.get("/tokens/queue", {
    params: { date },
  });

  return response.data;
};

// =====================================
// CALL NEXT PATIENT
// =====================================

export const callNextPatient = async (tokenId) => {
  const response = await api.patch(
    `/tokens/${tokenId}/call`
  );

  return response.data;
};

// =====================================
// UPDATE TOKEN STATUS
// =====================================

export const updateTokenStatus = async (
  tokenId,
  status
) => {
  const response = await api.patch(
    `/tokens/${tokenId}/status`,
    { status }
  );

  return response.data;
};

// =====================================
// GET PATIENT QUEUE POSITION
// =====================================

export const getQueuePosition = async (tokenId) => {
  const response = await api.get(
    `/tokens/${tokenId}/position`
  );

  return response.data;
};

