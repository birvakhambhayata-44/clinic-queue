
const express = require("express");
const router = express.Router();

const {
  addClinic,
  getAllClinics,
  getClinicById,
  updateClinic,
  deleteClinic,
} = require("../controllers/clinicController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Add Clinic - Admin Only
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  addClinic
);

// View All Clinics - All Logged-in Users
router.get(
  "/",
  protect,
  authorizeRoles("admin", "receptionist", "doctor", "patient"),
  getAllClinics
);

// View Single Clinic
router.get(
  "/:id",
  protect,
  authorizeRoles("admin", "receptionist", "doctor", "patient"),
  getClinicById
);

// Update Clinic - Admin Only
router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  updateClinic
);

// Delete Clinic - Admin Only
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteClinic
);

module.exports = router;
