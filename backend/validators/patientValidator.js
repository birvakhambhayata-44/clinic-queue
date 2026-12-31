
const { body, param } = require("express-validator");

const addPatientValidator = [
  body("userid")
    .notEmpty().withMessage("User ID is required.")
    .isMongoId().withMessage("Invalid User ID."),

  body("name")
    .trim()
    .notEmpty().withMessage("Patient name is required."),

  body("mobile")
    .matches(/^[0-9]{10}$/)
    .withMessage("Enter a valid 10-digit mobile number."),

  body("age")
    .isInt({ min: 0, max: 120 })
    .withMessage("Age must be between 0 and 120."),

  body("gender")
    .isIn(["Male", "Female", "Other"])
    .withMessage("Invalid gender."),

  body("address")
    .trim()
    .notEmpty().withMessage("Address is required.")
];

const updatePatientValidator = [
  param("id").isMongoId().withMessage("Invalid Patient ID."),

  body("age")
    .optional()
    .isInt({ min: 0, max: 120 })
    .withMessage("Age must be between 0 and 120."),

  body("gender")
    .optional()
    .isIn(["Male", "Female", "Other"])
    .withMessage("Invalid gender.")
];

module.exports = {
  addPatientValidator,
  updatePatientValidator
};
