
const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  getUserById,
  updateUser,
  changePassword,
  updateUserStatus
} = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Change Password - All Logged-in Users
router.patch(
  "/change-password",
  protect,
  changePassword
);

// Get All Users - Admin Only
router.get(
  "/",
  protect,
  authorizeRoles("admin"),
  getAllUsers
);

// Update User Status - Admin Only
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin"),
  updateUserStatus
);

// Get User By ID - Admin Only
router.get(
  "/:id",
  protect,
  authorizeRoles("admin"),
  getUserById
);

// Update User - Admin or Own Profile
router.put(
  "/:id",
  protect,
  updateUser
);

module.exports = router;
