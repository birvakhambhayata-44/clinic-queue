
const { body, param } = require("express-validator");

const bookAppointmentValidator = [
  body("patientid")
    .notEmpty().withMessage("Patient ID is required.")
    .isMongoId().withMessage("Invalid Patient ID."),

  body("doctorid")
    .notEmpty().withMessage("Doctor ID is required.")
    .isMongoId().withMessage("Invalid Doctor ID."),

  body("clinicid")
    .notEmpty().withMessage("Clinic ID is required.")
    .isMongoId().withMessage("Invalid Clinic ID."),

  body("date")
    .notEmpty().withMessage("Appointment date is required.")
    .isISO8601().withMessage("Enter a valid appointment date."),

  body("reason")
    .trim()
    .notEmpty().withMessage("Appointment reason is required.")
];

const updateAppointmentStatusValidator = [
  param("id").isMongoId().withMessage("Invalid Appointment ID."),

  body("status")
    .isIn(["pending", "confirmed", "cancelled", "completed"])
    .withMessage("Invalid appointment status.")
];

module.exports = {
  bookAppointmentValidator,
  updateAppointmentStatusValidator
};
