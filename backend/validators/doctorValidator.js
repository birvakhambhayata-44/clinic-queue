
const { body, param } = require("express-validator");

const addDoctorValidator = [
  body("userid")
    .notEmpty().withMessage("User ID is required.")
    .isMongoId().withMessage("Invalid User ID."),

  body("clinicid")
    .notEmpty().withMessage("Clinic ID is required.")
    .isMongoId().withMessage("Invalid Clinic ID."),

  body("name")
    .trim()
    .notEmpty().withMessage("Doctor name is required."),

  body("specialization")
    .trim()
    .notEmpty().withMessage("Specialization is required."),

  body("qualification")
    .trim()
    .notEmpty().withMessage("Qualification is required."),

  body("fees")
    .isFloat({ min: 0 }).withMessage("Fees must be zero or greater.")
];

const updateDoctorValidator = [
  param("id").isMongoId().withMessage("Invalid Doctor ID."),

  body("fees")
    .optional()
    .isFloat({ min: 0 }).withMessage("Fees must be zero or greater."),

  body("isavailable")
    .optional()
    .isBoolean().withMessage("Availability must be true or false.")
];

module.exports = {
  addDoctorValidator,
  updateDoctorValidator
};
