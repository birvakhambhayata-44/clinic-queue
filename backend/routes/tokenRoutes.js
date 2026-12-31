
const express = require("express");
const router = express.Router();

const {
  generatePatientToken,
  getAllTokens,
  getMyToken,
  getDoctorQueue,
  callNextPatient,
  updateTokenStatus,
} = require("../controllers/tokenController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Generate Patient Token - Receptionist
router.post(
  "/generate",
  protect,
  authorizeRoles("receptionist"),
  generatePatientToken
);

// Get All Tokens - Admin and Receptionist
router.get(
  "/",
  protect,
  authorizeRoles("admin", "receptionist"),
  getAllTokens
);

// Get My Token - Patient
router.get(
  "/my-token",
  protect,
  authorizeRoles("patient"),
  getMyToken
);

// Get Doctor Queue - Receptionist and Doctor
router.get(
  "/queue",
  protect,
  authorizeRoles("receptionist", "doctor"),
  getDoctorQueue
);

// Call Next Patient - Doctor
router.post(
  "/call-next",
  protect,
  authorizeRoles("doctor"),
  callNextPatient
);

// Update Token Status - Receptionist and Doctor
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("receptionist", "doctor"),
  updateTokenStatus
);

module.exports = router;
