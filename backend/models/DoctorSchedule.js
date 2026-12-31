
const mongoose = require("mongoose");

const doctorScheduleSchema = new mongoose.Schema(
  {
    doctorid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true
    },

    day: {
      type: String,
      enum: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
      ],
      required: true
    },

    starttime: {
      type: String,
      required: true
    },

    endtime: {
      type: String,
      required: true
    },

    maxpatients: {
      type: Number,
      required: true,
      min: 1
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

module.exports = mongoose.model(
  "DoctorSchedule",
  doctorScheduleSchema
);
