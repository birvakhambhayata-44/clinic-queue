
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  getDashboardReport,
  getAppointmentReport,
  getPatientReport,
  getPaymentReport,
  getDoctorReport,
  downloadAppointmentReport,
  downloadPaymentReport
} = require("../controllers/reportController");

// Dashboard
router.get("/dashboard", protect, getDashboardReport);

// Appointment Report
router.get("/appointments", protect, getAppointmentReport);

// Patient Report
router.get("/patients", protect, getPatientReport);

// Payment Report
router.get("/payments", protect, getPaymentReport);

// Doctor Report
router.get("/doctors", protect, getDoctorReport);

// Download Appointment CSV
router.get(
  "/download/appointments",
  protect,
  downloadAppointmentReport
);

// Download Payment CSV
router.get(
  "/download/payments",
  protect,
  downloadPaymentReport
);

module.exports = router;
