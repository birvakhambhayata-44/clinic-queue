
const Doctor = require("../models/Doctor");
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Token = require("../models/Token");
const Clinic = require("../models/Clinic");
const bcrypt = require("bcryptjs");

// Add Doctor
const addDoctor = async (req, res) => {
  try {
    const {
      clinicid,
      name,
      email,
      mobile,
      password,
      specialization,
      qualification,
      fees,
      isavailable = true,
    } = req.body;

    if (!name || !email || !mobile || !password || !specialization || !qualification || fees === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required doctor and account fields.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters." });
    }

    const clinic = clinicid
      ? await Clinic.findById(clinicid)
      : await Clinic.findOne().sort({ _id: 1 });
    if (!clinic) {
      return res.status(404).json({ success: false, message: "Clinic not found." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    let user = await User.findOne({ email: normalizedEmail });
    let createdUser = false;

    if (user && user.role !== "doctor") {
      return res.status(409).json({ success: false, message: "Email already registered." });
    }

    if (user && await Doctor.exists({ userid: user._id })) {
      return res.status(409).json({ success: false, message: "Doctor profile already exists for this account." });
    }

    if (!user) {
      const hashedPassword = await bcrypt.hash(password, 10);
      user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        mobile: mobile.trim(),
        password: hashedPassword,
        role: "doctor",
        isactive: true,
      });
      createdUser = true;
    }

    let doctor;
    try {
      doctor = await Doctor.create({
        userid: user._id,
        clinicid: clinic._id,
        name: name.trim(),
        specialization,
        qualification,
        fees: Number(fees),
        isavailable,
      });
    } catch (error) {
      if (createdUser) await user.deleteOne();
      throw error;
    }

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
    })
      .populate("clinicid", "clinicname city address")
      .populate("userid", "name email mobile isactive");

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

const updateMyDoctorProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userid: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: "Doctor profile not found." });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "Doctor account not found." });
    }

    const { name, email, mobile, specialization, qualification } = req.body;
    if (email && email.trim().toLowerCase() !== user.email) {
      const existingUser = await User.findOne({ email: email.trim().toLowerCase(), _id: { $ne: user._id } });
      if (existingUser) {
        return res.status(409).json({ success: false, message: "Email already registered." });
      }
      user.email = email.trim().toLowerCase();
    }

    if (name !== undefined) {
      user.name = name.trim();
      doctor.name = name.trim();
    }
    if (mobile !== undefined) user.mobile = mobile.trim();
    if (specialization !== undefined) doctor.specialization = specialization.trim();
    if (qualification !== undefined) doctor.qualification = qualification.trim();

    await Promise.all([user.save(), doctor.save()]);
    return res.status(200).json({
      success: true,
      message: "Doctor profile updated successfully.",
      data: doctor,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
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
  updateMyDoctorProfile,
};
