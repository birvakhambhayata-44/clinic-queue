
const Clinic = require("../models/Clinic");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");

// Add Clinic
const addClinic = async (req, res) => {
  try {
    const {
      clinicname,
      address,
      city,
      mobile,
      email,
      openingtime,
      closingtime,
    } = req.body;

    const clinic = await Clinic.create({
      clinicname,
      address,
      city,
      mobile,
      email,
      openingtime,
      closingtime,
    });

    res.status(201).json({
      success: true,
      message: "Clinic added successfully.",
      data: clinic,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Clinics
const getAllClinics = async (req, res) => {
  try {
    const clinics = await Clinic.find();

    res.status(200).json({
      success: true,
      count: clinics.length,
      data: clinics,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Clinic
const getClinicById = async (req, res) => {
  try {
    const clinic = await Clinic.findById(req.params.id);

    if (!clinic) {
      return res.status(404).json({
        success: false,
        message: "Clinic not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: clinic,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Clinic
const updateClinic = async (req, res) => {
  try {
    const clinic = await Clinic.findById(req.params.id);

    if (!clinic) {
      return res.status(404).json({
        success: false,
        message: "Clinic not found.",
      });
    }

    const allowedFields = [
      "clinicname",
      "address",
      "city",
      "mobile",
      "email",
      "openingtime",
      "closingtime",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        clinic[field] = req.body[field];
      }
    });

    await clinic.save();

    res.status(200).json({
      success: true,
      message: "Clinic updated successfully.",
      data: clinic,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Clinic
const deleteClinic = async (req, res) => {
  try {
    const clinic = await Clinic.findById(req.params.id);

    if (!clinic) {
      return res.status(404).json({
        success: false,
        message: "Clinic not found.",
      });
    }

    const doctorExists = await Doctor.exists({
      clinicid: clinic._id,
    });

    const appointmentExists = await Appointment.exists({
      clinicid: clinic._id,
    });

    if (doctorExists || appointmentExists) {
      return res.status(400).json({
        success: false,
        message:
          "Cannot delete clinic because doctors or appointments are linked to it.",
      });
    }

    await clinic.deleteOne();

    res.status(200).json({
      success: true,
      message: "Clinic deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addClinic,
  getAllClinics,
  getClinicById,
  updateClinic,
  deleteClinic,
};
