
const User = require("../models/User");
const Patient = require("../models/Patient");
const Appointment = require("../models/Appointment");
const Token = require("../models/Token");
const Payment = require("../models/Payment");
const bcrypt = require("bcryptjs");

// Add Receptionist
const addReceptionist = async (req, res) => {
  try {
    const { name, email, password, mobile } = req.body;

    if (!name || !email || !password || !mobile) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields."
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase()
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const receptionist = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      mobile,
      role: "receptionist",
      isactive: true
    });

    res.status(201).json({
      success: true,
      message: "Receptionist added successfully.",
      data: {
        id: receptionist._id,
        name: receptionist.name,
        email: receptionist.email,
        mobile: receptionist.mobile,
        role: receptionist.role,
        isactive: receptionist.isactive
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get All Receptionists
const getAllReceptionists = async (req, res) => {
  try {
    const receptionists = await User.find({
      role: "receptionist"
    }).select("-password");

    res.status(200).json({
      success: true,
      count: receptionists.length,
      data: receptionists
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get Receptionist By ID
const getReceptionistById = async (req, res) => {
  try {
    const receptionist = await User.findOne({
      _id: req.params.id,
      role: "receptionist"
    }).select("-password");

    if (!receptionist) {
      return res.status(404).json({
        success: false,
        message: "Receptionist not found."
      });
    }

    res.status(200).json({
      success: true,
      data: receptionist
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update Receptionist
const updateReceptionist = async (req, res) => {
  try {
    const receptionist = await User.findOne({
      _id: req.params.id,
      role: "receptionist"
    });

    if (!receptionist) {
      return res.status(404).json({
        success: false,
        message: "Receptionist not found."
      });
    }

    const { name, email, mobile } = req.body;

    if (email) {
      const existingUser = await User.findOne({
        email: email.toLowerCase(),
        _id: { $ne: receptionist._id }
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Email already registered."
        });
      }

      receptionist.email = email.toLowerCase();
    }

    if (name !== undefined) receptionist.name = name;
    if (mobile !== undefined) receptionist.mobile = mobile;

    await receptionist.save();

    res.status(200).json({
      success: true,
      message: "Receptionist updated successfully.",
      data: {
        id: receptionist._id,
        name: receptionist.name,
        email: receptionist.email,
        mobile: receptionist.mobile,
        role: receptionist.role,
        isactive: receptionist.isactive
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Activate / Deactivate Receptionist
const updateReceptionistStatus = async (req, res) => {
  try {
    const { isactive } = req.body;

    if (typeof isactive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isactive must be true or false."
      });
    }

    const receptionist = await User.findOne({
      _id: req.params.id,
      role: "receptionist"
    });

    if (!receptionist) {
      return res.status(404).json({
        success: false,
        message: "Receptionist not found."
      });
    }

    receptionist.isactive = isactive;
    await receptionist.save();

    res.status(200).json({
      success: true,
      message: "Receptionist status updated successfully.",
      data: {
        id: receptionist._id,
        name: receptionist.name,
        isactive: receptionist.isactive
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete Receptionist
const deleteReceptionist = async (req, res) => {
  try {
    const receptionist = await User.findOne({
      _id: req.params.id,
      role: "receptionist",
    });

    if (!receptionist) {
      return res.status(404).json({
        success: false,
        message: "Receptionist not found.",
      });
    }

    await receptionist.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Receptionist deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Receptionist Dashboard
const getReceptionistDashboard = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const dateRange = { $gte: today, $lt: tomorrow };
    const [
      totalPatients,
      todayAppointments,
      waitingTokens,
      completedAppointments,
      pendingAppointments,
      todayPayments
    ] = await Promise.all([
      Patient.countDocuments(),
      Appointment.countDocuments({ date: dateRange }),
      Token.countDocuments({ date: dateRange, status: "waiting" }),
      Appointment.countDocuments({ date: dateRange, status: "completed" }),
      Appointment.countDocuments({ date: dateRange, status: "pending" }),
      Payment.aggregate([
        {
          $match: {
            paymentstatus: "paid",
            paidAt: dateRange
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" }
          }
        }
      ])
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalPatients,
        todayAppointments,
        waitingTokens,
        completedAppointments,
        pendingAppointments,
        todayRevenue: todayPayments[0]?.total || 0
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
module.exports = {
  addReceptionist,
  getAllReceptionists,
  getReceptionistById,
  updateReceptionist,
  updateReceptionistStatus,
  deleteReceptionist,
  getReceptionistDashboard
};
