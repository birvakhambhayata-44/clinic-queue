
const mongoose = require("mongoose");
const Patient = require("../models/Patient");
require("dotenv").config();

const patients = [
  {
    _id: "678a50000000000000000001",
    userid: "678a10000000000000000004",
    name: "Amit Patel",
    mobile: "9876543213",
    age: 25,
    gender: "Male",
    address: "Manjalpur, Vadodara",
    bloodgroup: "B+"
  },
  {
    _id: "678a50000000000000000002",
    userid: "678a10000000000000000007",
    name: "Neha Shah",
    mobile: "9876543214",
    age: 30,
    gender: "Female",
    address: "Akota, Vadodara",
    bloodgroup: "O+"
  },
  {
    _id: "678a50000000000000000003",
    userid: "678a10000000000000000008",
    name: "Raj Mehta",
    mobile: "9876543215",
    age: 45,
    gender: "Male",
    address: "Gotri, Vadodara",
    bloodgroup: "A+"
  }
];

const seedPatients = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    for (const patient of patients) {
      await Patient.updateOne(
        { _id: patient._id },
        { $setOnInsert: patient },
        { upsert: true }
      );
    }

    console.log("Patients Seeded Successfully!");

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error("Patient Seeder Error:", error);

    await mongoose.connection.close();
    process.exit(1);
  }
};

seedPatients();
