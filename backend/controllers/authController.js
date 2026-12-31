
const User = require("../models/User");
const Patient = require("../models/Patient");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const generateJWT = require("../utils/generateJWT");
const generateToken = require("../utils/generateToken");
const sendEmail = require("../utils/emailService");

// ==========================================
// REGISTER USER (PATIENT)
// ==========================================
const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      mobile,
      age,
      gender,
      address,
      bloodgroup
    } = req.body;

    // Check required fields
    if (!name || !email || !password || !mobile) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, password and mobile."
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters."
      });
    }

    // Check existing email
    const existingUser = await User.findOne({
      email: email.toLowerCase()
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email is already registered."
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      mobile,
      role: "patient",
      isactive: true
    });

    // Create patient profile
    try {
      await Patient.create({
        userid: user._id,
        name,
        mobile,
        age,
        gender,
        address,
        bloodgroup
      });
    } catch (profileError) {
      // Remove user if patient profile creation fails
      await User.findByIdAndDelete(user._id);
      throw profileError;
    }

    // Generate JWT
    const token = generateJWT(user._id, user.role);

    res.status(201).json({
      success: true,
      message: "Patient registered successfully.",
      token,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ==========================================
// LOGIN USER
// ==========================================
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter email and password."
      });
    }

    // Find user and include password
    const user = await User.findOne({
      email: email.toLowerCase()
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    // Check account status
    if (!user.isactive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Contact admin."
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    // Generate JWT
    const token = generateJWT(user._id, user.role);

    res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ==========================================
// LOGOUT USER
// ==========================================
const logoutUser = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: "Logout successful. Please remove the token from the client."
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ==========================================
// GET LOGGED-IN USER PROFILE
// ==========================================
const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    let profile = null;

    // Get patient profile if role is patient
    if (user.role === "patient") {
      profile = await Patient.findOne({
        userid: user._id
      });
    }

    res.status(200).json({
      success: true,
      data: {
        user,
        profile
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ==========================================
// FORGOT PASSWORD
// ==========================================
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email address."
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase()
    });

    // Use the same response whether the account exists or not
    const successMessage =
      "If an account exists with this email, a password reset link will be sent.";

    if (!user) {
      return res.status(200).json({
        success: true,
        message: successMessage
      });
    }

    // Generate reset token
    const resetToken = generateToken();

    // Hash token before storing it
    user.resetpasswordtoken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Token expires after 15 minutes
    user.resetpasswordexpire = Date.now() + 15 * 60 * 1000;

    await user.save();

    // Reset URL
    const frontendURL =
      process.env.CLIENT_URL || "http://localhost:5173";

    const resetURL =
      `${frontendURL}/reset-password/${resetToken}`;

    try {
      await sendEmail({
        email: user.email,
        subject: "Clinic Queue - Password Reset",
        message: `Hello ${user.name},

You requested a password reset.

Click the following link to reset your password:
${resetURL}

This link expires in 15 minutes.

If you did not request this, please ignore this email.`,
        html: `
          <h2>Password Reset</h2>
          <p>Hello ${user.name},</p>
          <p>You requested a password reset.</p>
          <a href="${resetURL}">Reset Password</a>
          <p>This link expires in 15 minutes.</p>
          <p>If you did not request this, please ignore this email.</p>
        `
      });
    } catch (emailError) {
      // Remove reset token if email could not be sent
      user.resetpasswordtoken = undefined;
      user.resetpasswordexpire = undefined;
      await user.save();

      console.error("Password reset email failed:", emailError.message);

      return res.status(500).json({
        success: false,
        message: "Unable to send password reset email. Please try again later."
      });
    }

    res.status(200).json({
      success: true,
      message: successMessage
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ==========================================
// RESET PASSWORD
// ==========================================
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: "Reset token and new password are required."
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters."
      });
    }

    // Hash received token
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find user with valid, unexpired reset token
    const user = await User.findOne({
      resetpasswordtoken: hashedToken,
      resetpasswordexpire: { $gt: Date.now() }
    }).select("+resetpasswordtoken +resetpasswordexpire");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset token."
      });
    }

    // Hash new password
    user.password = await bcrypt.hash(password, 10);

    // Clear reset token
    user.resetpasswordtoken = undefined;
    user.resetpasswordexpire = undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password reset successfully. Please login again."
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ==========================================
// EXPORT ALL FUNCTIONS
// ==========================================
module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getMyProfile,
  forgotPassword,
  resetPassword
};
