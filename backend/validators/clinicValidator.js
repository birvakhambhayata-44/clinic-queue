
const { body, param } = require("express-validator");

const addClinicValidator = [
  body("clinicname")
    .trim()
    .notEmpty().withMessage("Clinic name is required."),

  body("address")
    .trim()
    .notEmpty().withMessage("Address is required."),

  body("city")
    .trim()
    .notEmpty().withMessage("City is required."),

  body("mobile")
    .matches(/^[0-9]{10}$/)
    .withMessage("Enter a valid 10-digit mobile number."),

  body("email")
    .isEmail().withMessage("Enter a valid email address."),

  body("openingtime")
    .notEmpty().withMessage("Opening time is required."),

  body("closingtime")
    .notEmpty().withMessage("Closing time is required.")
];

const updateClinicValidator = [
  param("id").isMongoId().withMessage("Invalid Clinic ID."),

  body("email")
    .optional()
    .isEmail().withMessage("Enter a valid email address."),

  body("mobile")
    .optional()
    .matches(/^[0-9]{10}$/)
    .withMessage("Enter a valid 10-digit mobile number.")
];

module.exports = {
  addClinicValidator,
  updateClinicValidator
};
