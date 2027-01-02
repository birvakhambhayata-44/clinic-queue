
const express = require("express");
const router = express.Router();

const {
  addDoctor,
  getAllDoctors,
  getDoctorById,
  updateDoctor,
  deleteDoctor,
  getMyDoctorProfile,
  updateMyDoctorProfile,
  getDoctorDashboard,
} = require("../controllers/doctorController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Add Doctor - Admin Only
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  addDoctor
);

// Get All Doctors
router.get(
  "/",
  protect,
  authorizeRoles("admin", "receptionist", "doctor", "patient"),
  getAllDoctors
);

// Doctor Dashboard
router.get(
  "/dashboard",
  protect,
  authorizeRoles("doctor"),
  getDoctorDashboard
);

// Get Logged-in Doctor Profile
router.get(
  "/my-profile",
  protect,
  authorizeRoles("doctor"),
  getMyDoctorProfile
);

router.put(
  "/my-profile",
  protect,
  authorizeRoles("doctor"),
  updateMyDoctorProfile
);

// Get Doctor By ID
router.get(
  "/:id",
  protect,
  authorizeRoles("admin", "receptionist", "doctor", "patient"),
  getDoctorById
);

// Update Doctor - Admin Only
router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  updateDoctor
);

// Delete Doctor - Admin Only
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteDoctor
);

module.exports = router;
