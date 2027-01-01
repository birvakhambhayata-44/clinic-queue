const mongoose = require("mongoose");
const Doctor = require("../models/Doctor");
const User = require("../models/User");
require("dotenv").config();

const doctors = [
  {
    _id: "678a30000000000000000001",
    email: "rahul@gmail.com",
    clinicid: "678a20000000000000000001",
    name: "Dr. Rahul Shah",
    specialization: "Cardiologist",
    qualification: "MBBS, MD",
    fees: 700,
    isavailable: true
  },
  {
    _id: "678a30000000000000000002",
    email: "priya@gmail.com",
    clinicid: "678a20000000000000000001",
    name: "Dr. Priya Mehta",
    specialization: "Dermatologist",
    qualification: "MBBS, MD Dermatology",
    fees: 500,
    isavailable: true
  },
  {
    _id: "678a30000000000000000003",
    email: "karan@gmail.com",
    clinicid: "678a20000000000000000002",
    name: "Dr. Karan Patel",
    specialization: "Dentist",
    qualification: "BDS, MDS",
    fees: 400,
    isavailable: true
  }
];

const seedDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    for (const { _id, email, ...doctorData } of doctors) {
      const user = await User.findOne({ email });
      if (!user) {
        console.warn(`Skipping doctor profile; no user account found for ${email}.`);
        continue;
      }

      await Doctor.findOneAndUpdate(
        { _id },
        { $set: { ...doctorData, userid: user._id } },
        {
          upsert: true,
          new: true,
          runValidators: true,
          setDefaultsOnInsert: true
        }
      );
    }

    console.log("Doctor profiles linked to user accounts successfully.");
  } catch (error) {
    console.error("Doctor Seeder Error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDoctors();
