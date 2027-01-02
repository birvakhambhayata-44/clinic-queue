const sendEmail = require("../utils/emailService");
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const Clinic = require("../models/Clinic");
const Token = require("../models/Token");

// Book Appointment

const bookAppointment = async (req, res) => {
  try {
    const {
      patientid: requestedPatientId,
      patientId,
      doctorid: requestedDoctorId,
      doctorId,
      clinicid: requestedClinicId,
      clinicId,
      date,
      appointmentDate,
      time,
      appointmentTime,
      reason
    } = req.body;

    const patientid = req.user.role === "patient"
      ? (await Patient.findOne({ userid: req.user._id }))?._id
      : requestedPatientId || patientId;
    const doctorid = requestedDoctorId || doctorId;

    const patient = patientid ? await Patient.findById(patientid) : null;
    const doctor = doctorid ? await Doctor.findById(doctorid) : null;
    const clinicid = requestedClinicId || clinicId || doctor?.clinicid;
    const clinic = clinicid ? await Clinic.findById(clinicid) : null;

    if (!patient || !doctor || !clinic) {
      return res.status(404).json({
        success: false,
        message: "Patient, doctor, or clinic not found."
      });
    }

    if (!doctor.isavailable) {
      return res.status(400).json({
        success: false,
        message: "Doctor is currently unavailable."
      });
    }

    if (doctor.clinicid.toString() !== clinicid.toString()) {
      return res.status(400).json({
        success: false,
        message: "Doctor does not belong to this clinic."
      });
    }

    // Patients can book only their own appointments.
    if (
      req.user.role === "patient" &&
      patient.userid.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only book your own appointment."
      });
    }

    const appointmentDay = date || appointmentDate;
    const appointmentClock = time || appointmentTime;
    const appointmentDateTime = new Date(
      appointmentClock ? `${appointmentDay}T${appointmentClock}` : appointmentDay
    );

    if (!appointmentDay || Number.isNaN(appointmentDateTime.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment date."
      });
    }

    if (appointmentDateTime < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Appointment date cannot be in the past."
      });
    }

    // Create Appointment
    const appointment = await Appointment.create({
      patientid,
      doctorid,
      clinicid,
      date: appointmentDateTime,
      reason,
      fees: doctor.fees,
      status: "pending"
    });

    // Send Appointment Confirmation Email
    const patientUser = await User.findById(patient.userid);

    if (patientUser && patientUser.email) {
      try {
        await sendEmail({
          email: patientUser.email,
          subject: "Appointment Booking Confirmation",

          message: `Hello ${patient.name},

Your appointment has been booked successfully.

Appointment ID: ${appointment._id}
Doctor: ${doctor.name}
Clinic: ${clinic.clinicname}
Appointment Date: ${appointmentDateTime.toLocaleString("en-IN") }
Fees: Rs. ${appointment.fees}
Status: ${appointment.status}

Thank you for choosing our clinic.`,

          html: `
            <h2>Appointment Confirmation</h2>
            <p>Hello ${patient.name},</p>
            <p>Your appointment has been booked successfully.</p>
            <p><b>Appointment ID:</b> ${appointment._id}</p>
            <p><b>Doctor:</b> ${doctor.name}</p>
            <p><b>Clinic:</b> ${clinic.clinicname}</p>
            <p><b>Appointment Date:</b> ${appointmentDateTime.toLocaleString("en-IN")}</p>
            <p><b>Fees:</b> Rs. ${appointment.fees}</p>
            <p><b>Status:</b> ${appointment.status}</p>
            <p>Thank you for choosing our clinic.</p>
          `
        });

        console.log("Appointment confirmation email sent.");
      } catch (emailError) {
        console.error("Email sending failed:", emailError.message);
      }
    }

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
      data: appointment
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get All Appointments
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("patientid", "name mobile age gender")
      .populate("doctorid", "name specialization")
      .populate("clinicid", "clinicname city");

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get My Appointments
const getMyAppointments = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "patient") {
      const patient = await Patient.findOne({ userid: req.user._id });

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: "Patient profile not found.",
        });
      }

      filter.patientid = patient._id;
    } else if (req.user.role === "doctor") {
      const doctor = await Doctor.findOne({ userid: req.user._id });

      if (!doctor) {
        return res.status(404).json({
          success: false,
          message: "Doctor profile not found.",
        });
      }

      filter.doctorid = doctor._id;
    } else if (req.user.role === "receptionist") {
      filter = {};
    }

    const appointments = await Appointment.find(filter)
      .populate("patientid", "name mobile")
      .populate("doctorid", "name specialization")
      .populate("clinicid", "clinicname city")
      .sort({ date: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Appointment By ID
const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("patientid", "name mobile")
      .populate("doctorid", "name specialization")
      .populate("clinicid", "clinicname city");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    // Prevent patients and doctors from viewing unrelated appointments.
    if (req.user.role === "patient") {
      const patient = await Patient.findOne({ userid: req.user._id });

      if (
        !patient ||
        appointment.patientid._id.toString() !== patient._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You cannot view this appointment.",
        });
      }
    }

    if (req.user.role === "doctor") {
      const doctor = await Doctor.findOne({ userid: req.user._id });

      if (
        !doctor ||
        appointment.doctorid._id.toString() !== doctor._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You cannot view this appointment.",
        });
      }
    }

    res.status(200).json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Cancel Appointment
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (
      req.user.role === "patient" &&
      appointment.patientid.toString() !== req.user.patientid?.toString()
    ) {
      const patient = await Patient.findOne({ userid: req.user._id });

      if (
        !patient ||
        appointment.patientid.toString() !== patient._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You can only cancel your own appointment.",
        });
      }
    }

    if (appointment.status === "completed") {
      return res.status(400).json({
        success: false,
        message: "Completed appointment cannot be cancelled.",
      });
    }

    if (appointment.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Appointment is already cancelled.",
      });
    }

    appointment.status = "cancelled";
    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully.",
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update an appointment from the receptionist workspace.
const updateAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found." });
    }
    if (["cancelled", "completed"].includes(appointment.status)) {
      return res.status(400).json({ success: false, message: "Cancelled or completed appointments cannot be edited." });
    }
    if (await Token.exists({ appointmentid: appointment._id })) {
      return res.status(400).json({ success: false, message: "An appointment with a generated token cannot be edited." });
    }

    const { doctorId, doctorid, date, appointmentDate, time, appointmentTime, reason } = req.body;
    const nextDoctorId = doctorid || doctorId;
    const nextDate = date || appointmentDate;
    const nextTime = time || appointmentTime;

    if (nextDoctorId) {
      const doctor = await Doctor.findById(nextDoctorId);
      if (!doctor) return res.status(404).json({ success: false, message: "Doctor not found." });
      if (!doctor.isavailable) return res.status(400).json({ success: false, message: "Doctor is currently unavailable." });
      appointment.doctorid = doctor._id;
      appointment.clinicid = doctor.clinicid;
      appointment.fees = doctor.fees;
    }
    if (nextDate) {
      const dateTime = new Date(nextTime ? `${nextDate}T${nextTime}` : nextDate);
      if (Number.isNaN(dateTime.getTime())) return res.status(400).json({ success: false, message: "Invalid appointment date." });
      appointment.date = dateTime;
    }
    if (reason !== undefined) appointment.reason = reason;

    await appointment.save();
    return res.status(200).json({ success: true, message: "Appointment updated successfully.", data: appointment });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Update Appointment Status
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "confirmed",
      "cancelled",
      "completed",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status.",
      });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    appointment.status = status;
    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment status updated successfully.",
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  bookAppointment,
  getAllAppointments,
  getMyAppointments,
  getAppointmentById,
  cancelAppointment,
  updateAppointment,
  updateAppointmentStatus,
};
