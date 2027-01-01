
import api from "./api";

// =====================================
// GET DASHBOARD REPORT
// =====================================

export const getDashboardReport = async (params = {}) => {
  const response = await api.get("/reports/dashboard", {
    params,
  });

  return response.data;
};

// =====================================
// GET APPOINTMENT REPORT
// =====================================

export const getAppointmentReport = async (params = {}) => {
  const response = await api.get("/reports/appointments", {
    params,
  });

  return response.data;
};

// =====================================
// GET DOCTOR REPORT
// =====================================

export const getDoctorReport = async (params = {}) => {
  const response = await api.get("/reports/doctors", {
    params,
  });

  return response.data;
};

// =====================================
// GET PAYMENT REPORT
// =====================================

export const getPaymentReport = async (params = {}) => {
  const response = await api.get("/reports/payments", {
    params,
  });

  return response.data;
};

// =====================================
// GET DAILY REPORT
// =====================================

export const getDailyReport = async (date) => {
  const response = await api.get("/reports/daily", {
    params: { date },
  });

  return response.data;
};

// =====================================
// GET MONTHLY REPORT
// =====================================

export const getMonthlyReport = async (month, year) => {
  const response = await api.get("/reports/monthly", {
    params: {
      month,
      year,
    },
  });

  return response.data;
};

// =====================================
// GET REPORT BY DATE RANGE
// =====================================

export const getReportByDateRange = async (
  startDate,
  endDate
) => {
  const response = await api.get("/reports/date-range", {
    params: {
      startDate,
      endDate,
    },
  });

  return response.data;
};

