
import { body, validationResult } from "express-validator";

// Registration validation
export const registerValidator = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Name is required"),

    body("email")
        .trim()
        .isEmail()
        .withMessage("Enter a valid email"),

    body("password")
        .isLength({ min: 6 })
        .withMessage("Password must contain at least 6 characters"),

    body("mobile")
        .matches(/^[0-9]{10}$/)
        .withMessage("Enter a valid 10-digit mobile number"),

    body("age")
        .isInt({ min: 0, max: 120 })
        .withMessage("Enter a valid age"),

    body("gender")
        .isIn(["Male", "Female", "Other"])
        .withMessage("Invalid gender"),

    body("address")
        .trim()
        .notEmpty()
        .withMessage("Address is required")
];

// Login validation
export const loginValidator = [
    body("email")
        .isEmail()
        .withMessage("Enter a valid email"),

    body("password")
        .notEmpty()
        .withMessage("Password is required")
];

// Forgot password validation
export const forgotPasswordValidator = [
    body("email")
        .isEmail()
        .withMessage("Enter a valid email")
];

// Reset password validation
export const resetPasswordValidator = [
    body("token")
        .notEmpty()
        .withMessage("Reset token is required"),

    body("password")
        .isLength({ min: 6 })
        .withMessage("Password must contain at least 6 characters")
];

// Check validation errors
export const validateRequest = (req, res, next) => {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors.array()
        });
    }

    next();
};
