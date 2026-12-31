
const mongoose = require("mongoose");
const Doctor = require("../models/Doctor");
require("dotenv").config();

const doctors = [
  {
    _id: "678a30000000000000000001",
    userid: "678a10000000000000000003",
    clinicid: "678a20000000000000000001",
    name: "Dr. Rahul Shah",
    specialization: "Cardiologist",
    qualification: "MBBS, MD",
    fees: 700,
    isavailable: true
  },
  {
    _id: "678a30000000000000000002",
    userid: "678a10000000000000000005",
    clinicid: "678a20000000000000000001",
    name: "Dr. Priya Mehta",
    specialization: "Dermatologist",
    qualification: "MBBS, MD Dermatology",
    fees: 500,
    isavailable: true
  },
  {
    _id: "678a30000000000000000003",
    userid: "678a10000000000000000006",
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

    for (const doctor of doctors) {
      await Doctor.updateOne(
        { _id: doctor._id },
        { $setOnInsert: doctor },
        { upsert: true }
      );
    }

    console.log("Doctors Seeded Successfully!");

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error("Doctor Seeder Error:", error);

    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDoctors();
