
const express = require("express");
const router = express.Router();

const {
  getAppointmentReport,
  getPatientReport,
  getPaymentReport,
  getDoctorReport,
  downloadAppointmentReport,
  downloadPaymentReport
} = require("../controllers/reportController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// All report routes are Admin only
router.use(protect, authorizeRoles("admin"));

// Appointment Report
router.get("/appointments", getAppointmentReport);

// Patient Report
router.get("/patients", getPatientReport);

// Payment Report
router.get("/payments", getPaymentReport);

// Doctor-wise Report
router.get("/doctors", getDoctorReport);

// Download Appointment CSV
router.get("/download/appointments", downloadAppointmentReport);

// Download Payment CSV
router.get("/download/payments", downloadPaymentReport);

module.exports = router;
