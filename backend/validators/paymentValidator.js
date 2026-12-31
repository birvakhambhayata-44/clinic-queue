
const { body, param } = require("express-validator");

const collectPaymentValidator = [
  body("appointmentid")
    .notEmpty().withMessage("Appointment ID is required.")
    .isMongoId().withMessage("Invalid Appointment ID."),

  body("paymentmethod")
    .isIn(["Cash", "UPI", "Card", "Online"])
    .withMessage("Invalid payment method.")
];

const updatePaymentStatusValidator = [
  param("id").isMongoId().withMessage("Invalid Payment ID."),

  body("paymentstatus")
    .isIn(["pending", "paid", "failed", "refunded"])
    .withMessage("Invalid payment status.")
];

module.exports = {
  collectPaymentValidator,
  updatePaymentStatusValidator
};
