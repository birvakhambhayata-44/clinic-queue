
const mongoose = require("mongoose");

const clinicSchema = new mongoose.Schema(
  {
    clinicname: {
      type: String,
      required: true,
      trim: true
    },

    address: {
      type: String,
      required: true
    },

    city: {
      type: String,
      required: true
    },

    mobile: {
      type: String,
      required: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true
    },

    openingtime: {
      type: String,
      required: true
    },

    closingtime: {
      type: String,
      required: true
    }
  },
  {
    versionKey: false
  }
);

module.exports = mongoose.model("Clinic", clinicSchema);
