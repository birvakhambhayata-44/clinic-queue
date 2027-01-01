
const Patient = require("../models/Patient");
const User = require("../models/User");
const bcrypt = require("bcryptjs");


// Add Patient - Receptionist
const addPatient = async (req, res) => {
  const { name, email, password, mobile, age, gender, bloodGroup, address } = req.body;

  if (!name?.trim() || !email?.trim() || !password || !mobile || age === undefined || !gender || !bloodGroup || !address?.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please provide all required patient fields."
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const numericAge = Number(age);
  if (!Number.isInteger(numericAge) || numericAge < 0 || numericAge > 120) {
    return res.status(400).json({ success: false, message: "Age must be between 0 and 120." });
  }
  if (password.length < 8) {
    return res.status(400).json({ success: false, message: "Password must contain at least 8 characters." });
  }

  let user;
  try {
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "Email already registered." });
    }

    const existingPatient = await Patient.findOne({ mobile });
    if (existingPatient) {
      return res.status(409).json({ success: false, message: "Mobile number already registered." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      mobile,
      role: "patient",
      isactive: true
    });

    const patient = await Patient.create({
      userid: user._id,
      name: name.trim(),
      mobile,
      age: numericAge,
      gender,
      bloodgroup: bloodGroup,
      address: address.trim()
    });

    return res.status(201).json({
      success: true,
      message: "Patient registered successfully.",
      data: patient
    });
  } catch (error) {
    if (user) {
      await User.findByIdAndDelete(user._id).catch(() => {});
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};
// Get All Patients
const getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find()
      .populate("userid", "email mobile isactive");

    res.status(200).json({
      success: true,
      count: patients.length,
      data: patients,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Patient By ID
const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate("userid", "email mobile isactive");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: patient,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Search Patient
const searchPatient = async (req, res) => {
  try {
    const { name, mobile } = req.query;

    if (!name && !mobile) {
      return res.status(400).json({
        success: false,
        message: "Please provide patient name or mobile number.",
      });
    }

    const searchConditions = [];

    if (name) {
      searchConditions.push({
        name: { $regex: name, $options: "i" },
      });
    }

    if (mobile) {
      searchConditions.push({
        mobile: { $regex: mobile, $options: "i" },
      });
    }

    const patients = await Patient.find({
      $or: searchConditions,
    }).populate("userid", "email mobile isactive");

    res.status(200).json({
      success: true,
      count: patients.length,
      data: patients,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Logged-in Patient Profile
const getMyPatientProfile = async (req, res) => {
  try {
    const patient = await Patient.findOne({
      userid: req.user._id,
    }).populate("userid", "email mobile");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: patient,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Patient
const updatePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found.",
      });
    }

    // Patient can update only their own profile.
    if (
      req.user.role === "patient" &&
      patient.userid.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot update another patient's profile.",
      });
    }

    const allowedFields = [
      "name",
      "mobile",
      "age",
      "gender",
      "address",
      "bloodgroup",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        patient[field] = req.body[field];
      }
    });

    await patient.save();

    res.status(200).json({
      success: true,
      message: "Patient updated successfully.",
      data: patient,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addPatient,
  getAllPatients,
  getPatientById,
  searchPatient,
  getMyPatientProfile,
  updatePatient,
};
