
const express = require("express");
const router = express.Router();

const {
  addDoctorSchedule,
  getAllDoctorSchedules,
  getSchedulesByDoctor,
  getDoctorScheduleById,
  updateDoctorSchedule,
  deleteDoctorSchedule,
} = require("../controllers/doctorScheduleController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Add Schedule - Admin Only
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  addDoctorSchedule
);

// Get All Schedules
router.get(
  "/",
  protect,
  authorizeRoles("admin", "receptionist", "doctor", "patient"),
  getAllDoctorSchedules
);

// Get Schedules By Doctor
router.get(
  "/doctor/:doctorid",
  protect,
  authorizeRoles("admin", "receptionist", "doctor", "patient"),
  getSchedulesByDoctor
);

// Get One Schedule
router.get(
  "/:id",
  protect,
  authorizeRoles("admin", "receptionist", "doctor", "patient"),
  getDoctorScheduleById
);

// Update Schedule - Admin Only
router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  updateDoctorSchedule
);

// Delete Schedule - Admin Only
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteDoctorSchedule
);

module.exports = router;
    
