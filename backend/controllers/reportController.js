
const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const Payment = require("../models/Payment");
const Doctor = require("../models/Doctor");
const generateCSVReport = require("../utils/generateReport");
const path = require("path");

// Helper: Get Date Range
const getDateRange = (req) => {
  const { startDate, endDate } = req.query;

  const start = startDate ? new Date(startDate) : new Date("2000-01-01");
  const end = endDate ? new Date(endDate) : new Date();

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null;
  }

  end.setHours(23, 59, 59, 999);

  if (start > end) {
    return null;
  }

  return { start, end };
};

// Appointment Report
const getAppointmentReport = async (req, res) => {
  try {
    const range = getDateRange(req);

    if (!range) {
      return res.status(400).json({
        success: false,
        message: "Invalid date range."
      });
    }

    const appointments = await Appointment.find({
      date: { $gte: range.start, $lte: range.end }
    })
      .populate("patientid", "name mobile")
      .populate("doctorid", "name specialization")
      .populate("clinicid", "clinicname")
      .sort({ date: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Patient Report
const getPatientReport = async (req, res) => {
  try {
    const patients = await Patient.find()
      .populate("userid", "email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: patients.length,
      data: patients
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Payment Report
const getPaymentReport = async (req, res) => {
  try {
    const range = getDateRange(req);

    if (!range) {
      return res.status(400).json({
        success: false,
        message: "Invalid date range."
      });
    }

    const payments = await Payment.find({
      paidAt: { $gte: range.start, $lte: range.end }
    })
      .populate("patientid", "name mobile")
      .populate("appointmentid", "date status")
      .sort({ paidAt: -1 });

    const totalRevenue = payments
      .filter(payment => payment.paymentstatus === "paid")
      .reduce((total, payment) => total + payment.amount, 0);

    res.status(200).json({
      success: true,
      count: payments.length,
      totalRevenue,
      data: payments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Doctor-wise Appointment Report
const getDoctorReport = async (req, res) => {
  try {
    const report = await Appointment.aggregate([
      {
        $group: {
          _id: "$doctorid",
          totalAppointments: { $sum: 1 },
          completedAppointments: {
            $sum: {
              $cond: [{ $eq: ["$status", "completed"] }, 1, 0]
            }
          },
          cancelledAppointments: {
            $sum: {
              $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0]
            }
          }
        }
      },
      {
        $lookup: {
          from: "doctors",
          localField: "_id",
          foreignField: "_id",
          as: "doctor"
        }
      },
      { $unwind: "$doctor" },
      {
        $project: {
          doctorName: "$doctor.name",
          specialization: "$doctor.specialization",
          totalAppointments: 1,
          completedAppointments: 1,
          cancelledAppointments: 1
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: report
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Download Appointment CSV
const downloadAppointmentReport = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("patientid", "name mobile")
      .populate("doctorid", "name")
      .populate("clinicid", "clinicname")
      .sort({ date: 1 });

    const rows = appointments.map(item => [
      item.patientid?.name,
      item.patientid?.mobile,
      item.doctorid?.name,
      item.clinicid?.clinicname,
      item.date?.toISOString(),
      item.status,
      item.fees
    ]);

    const filePath = generateCSVReport(
      `appointments-${Date.now()}.csv`,
      ["Patient", "Mobile", "Doctor", "Clinic", "Date", "Status", "Fees"],
      rows
    );

    res.download(filePath, (error) => {
      if (error) console.error("Report download error:", error.message);
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Download Payment CSV
const downloadPaymentReport = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("patientid", "name mobile")
      .populate("appointmentid", "date")
      .sort({ paidAt: -1 });

    const rows = payments.map(item => [
      item.patientid?.name,
      item.patientid?.mobile,
      item.appointmentid?.date?.toISOString(),
      item.amount,
      item.paymentmethod,
      item.paymentstatus,
      item.paidAt?.toISOString()
    ]);

    const filePath = generateCSVReport(
      `payments-${Date.now()}.csv`,
      ["Patient", "Mobile", "Appointment Date", "Amount", "Method", "Status", "Paid At"],
      rows
    );

    res.download(filePath, (error) => {
      if (error) console.error("Report download error:", error.message);
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAppointmentReport,
  getPatientReport,
  getPaymentReport,
  getDoctorReport,
  downloadAppointmentReport,
  downloadPaymentReport
};
