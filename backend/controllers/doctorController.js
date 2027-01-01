
const Doctor = require("../models/Doctor");
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Token = require("../models/Token");

// Add Doctor
const addDoctor = async (req, res) => {
  try {
    const {
      userid,
      clinicid,
      name,
      specialization,
      qualification,
      fees,
      isavailable,
    } = req.body;

    const user = await User.findById(userid);

    if (!user || user.role !== "doctor") {
      return res.status(400).json({
        success: false,
        message: "Valid doctor user account not found.",
      });
    }

    const existingDoctor = await Doctor.findOne({ userid });

    if (existingDoctor) {
      return res.status(400).json({
        success: false,
        message: "Doctor profile already exists.",
      });
    }

    const doctor = await Doctor.create({
      userid,
      clinicid,
      name,
      specialization,
      qualification,
      fees,
      isavailable,
    });

    res.status(201).json({
      success: true,
      message: "Doctor added successfully.",
      data: doctor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Doctors
const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate("userid", "email mobile isactive")
      .populate("clinicid", "clinicname city address");

    res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Doctor
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate("userid", "email mobile isactive")
      .populate("clinicid", "clinicname city address");

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Doctor
const updateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found.",
      });
    }

    const allowedFields = [
      "clinicid",
      "name",
      "specialization",
      "qualification",
      "fees",
      "isavailable",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        doctor[field] = req.body[field];
      }
    });

    await doctor.save();

    res.status(200).json({
      success: true,
      message: "Doctor updated successfully.",
      data: doctor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Doctor
const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found.",
      });
    }

    await doctor.deleteOne();

    res.status(200).json({
      success: true,
      message: "Doctor deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Doctor Dashboard
const getDoctorDashboard = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userid: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: "Doctor profile not found." });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateRange = { $gte: today, $lt: tomorrow };

    const [totalAppointments, todayAppointments, waitingPatients, completedConsultations, queue] = await Promise.all([
      Appointment.countDocuments({ doctorid: doctor._id }),
      Appointment.countDocuments({ doctorid: doctor._id, date: dateRange }),
      Token.countDocuments({ doctorid: doctor._id, date: dateRange, status: "waiting" }),
      Appointment.countDocuments({ doctorid: doctor._id, status: "completed" }),
      Token.find({
        doctorid: doctor._id,
        date: dateRange,
        status: { $in: ["waiting", "called"] }
      })
        .populate({
          path: "appointmentid",
          select: "date patientid",
          populate: { path: "patientid", select: "name" }
        })
        .sort({ tokenNo: 1 })
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalAppointments,
        todayAppointments,
        waitingPatients,
        completedConsultations,
        queue
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
// Get Logged-in Doctor Profile
const getMyDoctorProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({
      userid: req.user._id,
    }).populate("clinicid", "clinicname city address");

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addDoctor,
  getAllDoctors,
  getDoctorById,
  updateDoctor,
  deleteDoctor,
  getDoctorDashboard,
  getMyDoctorProfile,
};
