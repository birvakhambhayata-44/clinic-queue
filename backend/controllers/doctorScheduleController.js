
const DoctorSchedule = require("../models/DoctorSchedule");
const Doctor = require("../models/Doctor");

// Add Doctor Schedule
const addDoctorSchedule = async (req, res) => {
  try {
    const {
      doctorid,
      day,
      starttime,
      endtime,
      maxpatients,
      isavailable,
    } = req.body;

    const doctor = await Doctor.findById(doctorid);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found.",
      });
    }

    if (!doctor.isavailable) {
      return res.status(400).json({
        success: false,
        message: "Cannot add schedule for an unavailable doctor.",
      });
    }

    const existingSchedule = await DoctorSchedule.findOne({
      doctorid,
      day,
    });

    if (existingSchedule) {
      return res.status(400).json({
        success: false,
        message: "Schedule already exists for this doctor and day.",
      });
    }

    const schedule = await DoctorSchedule.create({
      doctorid,
      day,
      starttime,
      endtime,
      maxpatients,
      isavailable,
    });

    res.status(201).json({
      success: true,
      message: "Doctor schedule added successfully.",
      data: schedule,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Doctor Schedules
const getAllDoctorSchedules = async (req, res) => {
  try {
    const schedules = await DoctorSchedule.find()
      .populate("doctorid", "name specialization clinicid");

    res.status(200).json({
      success: true,
      count: schedules.length,
      data: schedules,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Schedules By Doctor
const getSchedulesByDoctor = async (req, res) => {
  try {
    const schedules = await DoctorSchedule.find({
      doctorid: req.params.doctorid,
    }).populate("doctorid", "name specialization");

    res.status(200).json({
      success: true,
      count: schedules.length,
      data: schedules,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get One Doctor Schedule
const getDoctorScheduleById = async (req, res) => {
  try {
    const schedule = await DoctorSchedule.findById(req.params.id)
      .populate("doctorid", "name specialization clinicid");

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: "Doctor schedule not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: schedule,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Doctor Schedule
const updateDoctorSchedule = async (req, res) => {
  try {
    const schedule = await DoctorSchedule.findById(req.params.id);

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: "Doctor schedule not found.",
      });
    }

    const allowedFields = [
      "day",
      "starttime",
      "endtime",
      "maxpatients",
      "isavailable",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        schedule[field] = req.body[field];
      }
    });

    await schedule.save();

    res.status(200).json({
      success: true,
      message: "Doctor schedule updated successfully.",
      data: schedule,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Doctor Schedule
const deleteDoctorSchedule = async (req, res) => {
  try {
    const schedule = await DoctorSchedule.findById(req.params.id);

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: "Doctor schedule not found.",
      });
    }

    await schedule.deleteOne();

    res.status(200).json({
      success: true,
      message: "Doctor schedule deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addDoctorSchedule,
  getAllDoctorSchedules,
  getSchedulesByDoctor,
  getDoctorScheduleById,
  updateDoctorSchedule,
  deleteDoctorSchedule,
};
