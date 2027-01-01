
const User = require("../models/User");
const Clinic = require("../models/Clinic");
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");
const Appointment = require("../models/Appointment");
const Token = require("../models/Token");
const Payment = require("../models/Payment");

const generateCSVReport = require("../utils/generateReport");

// ======================================
// HELPER: GET DATE RANGE
// ======================================
const getDateRange = (req) => {
  const { startDate, endDate } = req.query;

  const start = startDate
    ? new Date(startDate)
    : new Date("2000-01-01");

  const end = endDate
    ? new Date(endDate)
    : new Date();

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime())
  ) {
    return null;
  }

  end.setHours(23, 59, 59, 999);

  if (start > end) {
    return null;
  }

  return { start, end };
};

// ======================================
// DASHBOARD REPORT
// ======================================
const getDashboardReport = async (req, res) => {
  try {
    const [
      totalUsers,
      totalClinics,
      totalDoctors,
      totalPatients,
      totalAppointments,
      totalTokens,
      totalPayments
    ] = await Promise.all([
      User.countDocuments(),
      Clinic.countDocuments(),
      Doctor.countDocuments(),
      Patient.countDocuments(),
      Appointment.countDocuments(),
      Token.countDocuments(),
      Payment.countDocuments()
    ]);

    const revenueResult = await Payment.aggregate([
      {
        $match: {
          paymentstatus: "paid"
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$amount" }
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      message: "Dashboard report fetched successfully",
      data: {
        totalUsers,
        totalClinics,
        totalDoctors,
        totalPatients,
        totalAppointments,
        totalTokens,
        totalPayments,
        totalRevenue: revenueResult[0]?.totalRevenue || 0
      }
    });

  } catch (error) {
    console.error("Dashboard Report Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ======================================
// APPOINTMENT REPORT
// ======================================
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
      date: {
        $gte: range.start,
        $lte: range.end
      }
    })
      .populate("patientid", "name mobile")
      .populate("doctorid", "name specialization")
      .populate("clinicid", "clinicname")
      .sort({ date: 1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ======================================
// PATIENT REPORT
// ======================================
const getPatientReport = async (req, res) => {
  try {
    const patients = await Patient.find()
      .populate("userid", "email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: patients.length,
      data: patients
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ======================================
// PAYMENT REPORT
// ======================================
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
      paidAt: {
        $gte: range.start,
        $lte: range.end
      }
    })
      .populate("patientid", "name mobile")
      .populate("appointmentid", "date status")
      .sort({ paidAt: -1 });

    const totalRevenue = payments
      .filter(payment => payment.paymentstatus === "paid")
      .reduce(
        (total, payment) => total + Number(payment.amount || 0),
        0
      );

    return res.status(200).json({
      success: true,
      count: payments.length,
      totalRevenue,
      data: payments
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ======================================
// DOCTOR REPORT
// ======================================
const getDoctorReport = async (req, res) => {
  try {
    const report = await Appointment.aggregate([
      {
        $group: {
          _id: "$doctorid",
          totalAppointments: { $sum: 1 },
          completedAppointments: {
            $sum: {
              $cond: [
                { $eq: ["$status", "completed"] },
                1,
                0
              ]
            }
          },
          cancelledAppointments: {
            $sum: {
              $cond: [
                { $eq: ["$status", "cancelled"] },
                1,
                0
              ]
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
      {
        $unwind: "$doctor"
      },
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

    return res.status(200).json({
      success: true,
      data: report
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ======================================
// DOWNLOAD APPOINTMENT CSV
// ======================================
const downloadAppointmentReport = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("patientid", "name mobile")
      .populate("doctorid", "name")
      .populate("clinicid", "clinicname")
      .sort({ date: 1 });

    const rows = appointments.map(item => [
      item.patientid?.name || "",
      item.patientid?.mobile || "",
      item.doctorid?.name || "",
      item.clinicid?.clinicname || "",
      item.date?.toISOString() || "",
      item.status || "",
      item.fees || 0
    ]);

    const filePath = generateCSVReport(
      `appointments-${Date.now()}.csv`,
      [
        "Patient",
        "Mobile",
        "Doctor",
        "Clinic",
        "Date",
        "Status",
        "Fees"
      ],
      rows
    );

    return res.download(filePath);

  } catch (error) {
    console.error("Appointment CSV Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ======================================
// DOWNLOAD PAYMENT CSV
// ======================================
const downloadPaymentReport = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("patientid", "name mobile")
      .populate("appointmentid", "date")
      .sort({ paidAt: -1 });

    const rows = payments.map(item => [
      item.patientid?.name || "",
      item.patientid?.mobile || "",
      item.appointmentid?.date?.toISOString() || "",
      item.amount || 0,
      item.paymentmethod || "",
      item.paymentstatus || "",
      item.paidAt?.toISOString() || ""
    ]);

    const filePath = generateCSVReport(
      `payments-${Date.now()}.csv`,
      [
        "Patient",
        "Mobile",
        "Appointment Date",
        "Amount",
        "Method",
        "Status",
        "Paid At"
      ],
      rows
    );

    return res.download(filePath);

  } catch (error) {
    console.error("Payment CSV Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ======================================
// EXPORT ALL FUNCTIONS
// ======================================
module.exports = {
  getDashboardReport,
  getAppointmentReport,
  getPatientReport,
  getPaymentReport,
  getDoctorReport,
  downloadAppointmentReport,
  downloadPaymentReport
};
