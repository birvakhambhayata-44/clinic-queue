
const mongoose = require("mongoose");

const tokenSchema = new mongoose.Schema(
  {
    appointmentid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true
    },

    doctorid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true
    },

    date: {
      type: Date,
      required: true
    },

    tokenNo: {
      type: Number,
      required: true,
      min: 1
    },

    status: {
      type: String,
      enum: [
        "waiting",
        "called",
        "completed",
        "skipped",
        "cancelled"
      ],
      default: "waiting"
    },

    calledAt: {
      type: Date,
      default: null
    },

    completedAt: {
      type: Date,
      default: null
    }
  },
  {
    versionKey: false
  }
);

module.exports = mongoose.model("Token", tokenSchema);
