
const express = require("express");
const router = express.Router();

const {
  bookAppointment,
  getAllAppointments,
  getMyAppointments,
  getAppointmentById,
  cancelAppointment,
  updateAppointment,
  updateAppointmentStatus,
} = require("../controllers/appointmentController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Book Appointment
router.post(
  "/",
  protect,
  authorizeRoles("patient", "receptionist"),
  bookAppointment
);

// Get My Appointments
router.get(
  "/my-appointments",
  protect,
  authorizeRoles("admin", "receptionist", "doctor", "patient"),
  getMyAppointments
);

// Get All Appointments
router.get(
  "/",
  protect,
  authorizeRoles("admin", "receptionist"),
  getAllAppointments
);

// Update Appointment Status
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin", "receptionist"),
  updateAppointmentStatus
);

router.put(
  "/:id",
  protect,
  authorizeRoles("admin", "receptionist"),
  updateAppointment
);

// Cancel Appointment
router.patch(
  "/:id/cancel",
  protect,
  authorizeRoles("patient", "receptionist"),
  cancelAppointment
);

// Get Appointment By ID
router.get(
  "/:id",
  protect,
  authorizeRoles("admin", "receptionist", "doctor", "patient"),
  getAppointmentById
);

module.exports = router;
