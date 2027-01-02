
const express = require("express");
const router = express.Router();

const {
  addPatient,
  getAllPatients,
  getPatientById,
  searchPatient,
  getMyPatientProfile,
  updatePatient,
  deletePatient,
} = require("../controllers/patientController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Add Patient - Receptionist
router.post("/", protect, authorizeRoles("receptionist"), addPatient);

// Search Patient
router.get(
  "/search",
  protect,
  authorizeRoles("admin", "receptionist", "doctor"),
  searchPatient
);

// Get My Patient Profile
router.get(
  "/my-profile",
  protect,
  authorizeRoles("patient"),
  getMyPatientProfile
);

// Get All Patients
router.get(
  "/",
  protect,
  authorizeRoles("admin", "receptionist", "doctor"),
  getAllPatients
);

// Get Patient By ID
router.get(
  "/:id",
  protect,
  authorizeRoles("admin", "receptionist", "doctor"),
  getPatientById
);

// Update Patient
router.put(
  "/:id",
  protect,
  authorizeRoles("admin", "receptionist", "patient"),
  updatePatient
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("admin", "receptionist"),
  deletePatient
);

module.exports = router;
