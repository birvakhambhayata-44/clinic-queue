
const express = require("express");
const router = express.Router();

const {
  addReceptionist,
  getAllReceptionists,
  getReceptionistById,
  updateReceptionist,
  updateReceptionistStatus,
  deleteReceptionist,
  getReceptionistDashboard
} = require("../controllers/receptionistController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Receptionist Dashboard
router.get(
  "/dashboard",
  protect,
  authorizeRoles("receptionist"),
  getReceptionistDashboard
);

// Add Receptionist
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  addReceptionist
);

// Get All Receptionists
router.get(
  "/",
  protect,
  authorizeRoles("admin"),
  getAllReceptionists
);

// Update Receptionist Status
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin"),
  updateReceptionistStatus
);

// Get Receptionist By ID
router.get(
  "/:id",
  protect,
  authorizeRoles("admin"),
  getReceptionistById
);

// Update Receptionist
router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  updateReceptionist
);

// Delete Receptionist - Admin Only
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteReceptionist
);

module.exports = router;
