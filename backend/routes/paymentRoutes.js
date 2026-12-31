
const express = require("express");
const router = express.Router();

const {
  collectPayment,
  getAllPayments,
  getMyPaymentHistory,
  getPaymentById,
  updatePaymentStatus,
} = require("../controllers/paymentController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Collect Payment - Receptionist
router.post(
  "/collect",
  protect,
  authorizeRoles("receptionist"),
  collectPayment
);

// Get My Payment History - Patient
router.get(
  "/my-history",
  protect,
  authorizeRoles("patient"),
  getMyPaymentHistory
);

// Get All Payments - Admin and Receptionist
router.get(
  "/",
  protect,
  authorizeRoles("admin", "receptionist"),
  getAllPayments
);

// Update Payment Status - Admin
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin"),
  updatePaymentStatus
);

// Get Payment By ID
router.get(
  "/:id",
  protect,
  authorizeRoles("admin", "receptionist", "patient"),
  getPaymentById
);

module.exports = router;
