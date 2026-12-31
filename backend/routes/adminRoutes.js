
const express = require("express");
const router = express.Router();

const {
  getAdminDashboard,
  getAllUsers,
  updateUserStatus,
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Admin Dashboard
router.get(
  "/dashboard",
  protect,
  authorizeRoles("admin"),
  getAdminDashboard
);

// Get All Users
router.get(
  "/users",
  protect,
  authorizeRoles("admin"),
  getAllUsers
);

// Activate / Deactivate User
router.patch(
  "/users/:id/status",
  protect,
  authorizeRoles("admin"),
  updateUserStatus
);

module.exports = router;
