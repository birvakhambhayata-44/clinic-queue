
const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
require("dotenv").config();

const appointments = [
  {
    _id: "678a60000000000000000001",
    patientid: "678a50000000000000000001",
    doctorid: "678a30000000000000000001",
    clinicid: "678a20000000000000000001",
    date: new Date("2026-12-28"),
    reason: "Chest pain and regular checkup",
    status: "confirmed",
    fees: 700,
    createdat: new Date("2026-12-27T10:00:00Z")
  },
  {
    _id: "678a60000000000000000002",
    patientid: "678a50000000000000000002",
    doctorid: "678a30000000000000000002",
    clinicid: "678a20000000000000000001",
    date: new Date("2026-12-28"),
    reason: "Skin allergy",
    status: "confirmed",
    fees: 500,
    createdat: new Date("2026-12-27T11:00:00Z")
  },
  {
    _id: "678a60000000000000000003",
    patientid: "678a50000000000000000003",
    doctorid: "678a30000000000000000003",
    clinicid: "678a20000000000000000002",
    date: new Date("2026-12-29"),
    reason: "Tooth pain",
    status: "pending",
    fees: 400,
    createdat: new Date("2026-12-28T08:00:00Z")
  }
];

const seedAppointments = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    for (const appointment of appointments) {
      await Appointment.updateOne(
        { _id: appointment._id },
        { $setOnInsert: appointment },
        { upsert: true }
      );
    }

    console.log("Appointments Seeded Successfully!");

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error("Appointment Seeder Error:", error);

    await mongoose.connection.close();
    process.exit(1);
  }
};

seedAppointments();
