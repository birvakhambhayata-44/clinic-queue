
const mongoose = require("mongoose");
const DoctorSchedule = require("../models/DoctorSchedule");
require("dotenv").config();

const doctorSchedules = [
  {
    _id: "678a40000000000000000001",
    doctorid: "678a30000000000000000001",
    day: "Monday",
    starttime: "09:00 AM",
    endtime: "01:00 PM",
    maxpatients: 20,
    isavailable: true
  },
  {
    _id: "678a40000000000000000002",
    doctorid: "678a30000000000000000001",
    day: "Tuesday",
    starttime: "09:00 AM",
    endtime: "01:00 PM",
    maxpatients: 20,
    isavailable: true
  },
  {
    _id: "678a40000000000000000003",
    doctorid: "678a30000000000000000002",
    day: "Monday",
    starttime: "02:00 PM",
    endtime: "06:00 PM",
    maxpatients: 15,
    isavailable: true
  },
  {
    _id: "678a40000000000000000004",
    doctorid: "678a30000000000000000003",
    day: "Wednesday",
    starttime: "10:00 AM",
    endtime: "02:00 PM",
    maxpatients: 12,
    isavailable: true
  }
];

const seedDoctorSchedules = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    for (const schedule of doctorSchedules) {
      await DoctorSchedule.updateOne(
        { _id: schedule._id },
        { $setOnInsert: schedule },
        { upsert: true }
      );
    }

    console.log("Doctor Schedules Seeded Successfully!");

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error("Doctor Schedule Seeder Error:", error);

    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDoctorSchedules();
