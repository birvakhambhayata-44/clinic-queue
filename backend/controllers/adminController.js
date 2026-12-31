
const User = require("../models/User");
const Clinic = require("../models/Clinic");
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");
const Appointment = require("../models/Appointment");
const Payment = require("../models/Payment");

// Admin Dashboard
const getAdminDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalClinics = await Clinic.countDocuments();
    const totalDoctors = await Doctor.countDocuments();
    const totalPatients = await Patient.countDocuments();
    const totalAppointments = await Appointment.countDocuments();

    const totalRevenue = await Payment.aggregate([
      {
        $match: {
          paymentstatus: "paid",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      message: "Admin dashboard data fetched successfully.",
      data: {
        totalUsers,
        totalClinics,
        totalDoctors,
        totalPatients,
        totalAppointments,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Activate / Deactivate User
const updateUserStatus = async (req, res) => {
  try {
    const { isactive } = req.body;

    if (typeof isactive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isactive must be true or false.",
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role === "admin" && !isactive) {
      return res.status(400).json({
        success: false,
        message: "Admin account cannot be deactivated using this route.",
      });
    }

    user.isactive = isactive;
    await user.save();

    res.status(200).json({
      success: true,
      message: "User status updated successfully.",
      data: {
        id: user._id,
        name: user.name,
        role: user.role,
        isactive: user.isactive,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getAdminDashboard,
  getAllUsers,
  updateUserStatus,
};
