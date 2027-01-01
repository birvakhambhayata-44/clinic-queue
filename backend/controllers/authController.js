
const User = require("../models/User");
const Patient = require("../models/Patient");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const generateJWT = require("../utils/generateJWT");
const generateToken = require("../utils/generateToken");
const sendEmail = require("../utils/emailService");

// ======================================
// REGISTER PATIENT
// ======================================
const registerUser = async (req, res) => {
  try {
    const { name, email, password, mobile } = req.body;

    if (!name || !email || !password || !mobile) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields."
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      mobile,
      role: "patient",
      isactive: true
    });

    await Patient.create({
      userid: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile
    });

    const token = generateJWT(user._id, user.role);

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Register Error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed.",
      error: error.message
    });
  }
};

// ======================================
// LOGIN USER
// ======================================
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter email and password."
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found. Please check your email."
      });
    }

    if (user.isactive !== true) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive."
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Incorrect password."
      });
    }

    const token = generateJWT(user._id, user.role);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during login."
    });
  }
};

// ======================================
// LOGOUT USER
// ======================================
const logoutUser = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: "Logout successful."
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Logout failed."
    });
  }
};

// ======================================
// GET LOGGED-IN USER PROFILE
// ======================================
const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    let patient = null;

    if (user.role === "patient") {
      patient = await Patient.findOne({
        userid: user._id
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role
      },
      patient
    });

  } catch (error) {
    console.error("Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to get profile."
    });
  }
};

// ======================================
// FORGOT PASSWORD
// ======================================
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email."
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetpasswordtoken = hashedToken;

    user.resetpasswordexpire = Date.now() + 15 * 60 * 1000;

    await user.save();

    const resetURL =
      `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    const message = `
      You requested a password reset.

      Click this link to reset your password:
      ${resetURL}

      This link expires in 15 minutes.
    `;

    await sendEmail({
      email: user.email,
      subject: "Password Reset Request",
      message
    });

    return res.status(200).json({
      success: true,
      message: "Password reset email sent."
    });

  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send password reset email."
    });
  }
};

// ======================================
// RESET PASSWORD
// ======================================
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters."
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      resetpasswordtoken: hashedToken,
      resetpasswordexpire: { $gt: Date.now() }
    }).select("+resetpasswordtoken +resetpasswordexpire");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset token."
      });
    }

    user.password = await bcrypt.hash(password, 10);

    user.resetpasswordtoken = undefined;
    user.resetpasswordexpire = undefined;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successful."
    });

  } catch (error) {
    console.error("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Password reset failed."
    });
  }
};

// ======================================
// EXPORT FUNCTIONS
// ======================================
module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getMyProfile,
  forgotPassword,
  resetPassword
};
