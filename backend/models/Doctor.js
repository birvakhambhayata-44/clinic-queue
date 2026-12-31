
const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    userid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    clinicid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Clinic",
      required: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    specialization: {
      type: String,
      required: true
    },

    qualification: {
      type: String,
      required: true
    },

    fees: {
      type: Number,
      required: true
    },

    isavailable: {
      type: Boolean,
      default: true
    }
  },
  {
    versionKey: false
  }
);

module.exports = mongoose.model("Doctor", doctorSchema);
