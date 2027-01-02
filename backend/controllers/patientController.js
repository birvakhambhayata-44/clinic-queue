
const Patient = require("../models/Patient");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const Appointment = require("../models/Appointment");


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
    const { name, mobile, search } = req.query;
    const searchValue = search?.trim();

    if (!name && !mobile && !searchValue) {
      return res.status(400).json({
        success: false,
        message: "Please provide patient name or mobile number.",
      });
    }

    const searchConditions = [];

    const safeName = name || searchValue;
    const safeMobile = mobile || searchValue;
    const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    if (safeName) {
      searchConditions.push({
        name: { $regex: escapeRegex(safeName), $options: "i" },
      });
    }

    if (safeMobile) {
      searchConditions.push({
        mobile: { $regex: escapeRegex(safeMobile), $options: "i" },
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

    const { name, email, mobile, age, gender, address } = req.body;
    const bloodgroup = req.body.bloodgroup ?? req.body.bloodGroup;
    if (name !== undefined) patient.name = name;
    if (mobile !== undefined) patient.mobile = mobile;
    if (age !== undefined) patient.age = age;
    if (gender !== undefined) patient.gender = gender;
    if (address !== undefined) patient.address = address;
    if (bloodgroup !== undefined && bloodgroup !== "") patient.bloodgroup = bloodgroup;

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();
      const duplicate = await User.findOne({ email: normalizedEmail, _id: { $ne: patient.userid } });
      if (duplicate) return res.status(409).json({ success: false, message: "Email already registered." });
      await User.findByIdAndUpdate(patient.userid, { email: normalizedEmail, name: name ?? patient.name, mobile: mobile ?? patient.mobile });
    } else if (name !== undefined || mobile !== undefined) {
      await User.findByIdAndUpdate(patient.userid, { ...(name !== undefined && { name }), ...(mobile !== undefined && { mobile }) });
    }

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

// Delete a patient only when no appointment history would be orphaned.
const deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ success: false, message: "Patient not found." });

    if (await Appointment.exists({ patientid: patient._id })) {
      return res.status(400).json({ success: false, message: "This patient has appointment history and cannot be deleted." });
    }

    await Patient.deleteOne({ _id: patient._id });
    await User.deleteOne({ _id: patient.userid, role: "patient" });
    return res.status(200).json({ success: true, message: "Patient deleted successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  addPatient,
  getAllPatients,
  getPatientById,
  searchPatient,
  getMyPatientProfile,
  updatePatient,
  deletePatient,
};
