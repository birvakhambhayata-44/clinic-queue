
const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patientid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true
    },

    doctorid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true
    },

    clinicid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Clinic",
      required: true
    },

    date: {
      type: Date,
      required: true
    },

    reason: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "cancelled",
        "completed"
      ],
      default: "pending"
    },

    fees: {
      type: Number,
      required: true,
      min: 0
    },

    createdat: {
      type: Date,
      default: Date.now
    }
  },
  {
    versionKey: false
  }
);

module.exports = mongoose.model(
  "Appointment",
  appointmentSchema
);
