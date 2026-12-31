
const Payment = require("../models/Payment");
const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");

// Collect Appointment Fees
const collectPayment = async (req, res) => {
  try {
    const { appointmentid, paymentmethod } = req.body;

    const allowedMethods = ["Cash", "UPI", "Card", "Online"];

    if (!allowedMethods.includes(paymentmethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    const appointment = await Appointment.findById(appointmentid);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (appointment.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cannot collect payment for a cancelled appointment.",
      });
    }

    const existingPayment = await Payment.findOne({ appointmentid });

    if (existingPayment) {
      return res.status(400).json({
        success: false,
        message: "Payment record already exists for this appointment.",
        data: existingPayment,
      });
    }

    const payment = await Payment.create({
      appointmentid,
      patientid: appointment.patientid,
      amount: appointment.fees,
      paymentmethod,
      paymentstatus: "paid",
      paidAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "Payment collected successfully.",
      data: payment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Payments
const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("appointmentid", "date status")
      .populate("patientid", "name mobile")
      .sort({ paidAt: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get My Payment History - Patient
const getMyPaymentHistory = async (req, res) => {
  try {
    const patient = await Patient.findOne({
      userid: req.user._id,
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    const payments = await Payment.find({
      patientid: patient._id,
    })
      .populate("appointmentid", "date status")
      .sort({ paidAt: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Payment By ID
const getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate("appointmentid", "date status")
      .populate("patientid", "name mobile");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    if (req.user.role === "patient") {
      const patient = await Patient.findOne({
        userid: req.user._id,
      });

      if (
        !patient ||
        payment.patientid._id.toString() !== patient._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You cannot view this payment.",
        });
      }
    }

    res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Payment Status - Admin Only
const updatePaymentStatus = async (req, res) => {
  try {
    const { paymentstatus } = req.body;

    const allowedStatuses = [
      "pending",
      "paid",
      "failed",
      "refunded",
    ];

    if (!allowedStatuses.includes(paymentstatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    payment.paymentstatus = paymentstatus;
    payment.paidAt =
      paymentstatus === "paid" ? new Date() : null;

    await payment.save();

    res.status(200).json({
      success: true,
      message: "Payment status updated successfully.",
      data: payment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  collectPayment,
  getAllPayments,
  getMyPaymentHistory,
  getPaymentById,
  updatePaymentStatus,
};
