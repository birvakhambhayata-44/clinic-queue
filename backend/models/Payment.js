
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    appointmentid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true
    },

    patientid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true
    },

    amount: {
      type: Number,
      required: true,
      min: 0
    },

    paymentmethod: {
      type: String,
      enum: ["UPI", "Cash", "Card", "Net Banking"],
      required: true
    },

    paymentstatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending"
    },

    paidAt: {
      type: Date,
      default: null
    }
  },
  {
    versionKey: false
  }
);

module.exports = mongoose.model("Payment", paymentSchema);
