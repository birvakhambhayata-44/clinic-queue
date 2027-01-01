const mongoose = require("mongoose");
const Patient = require("../models/Patient");
const User = require("../models/User");
require("dotenv").config();

const patients = [
  {
    _id: "678a50000000000000000001",
    email: "amit@gmail.com",
    name: "Amit Patel",
    mobile: "9876543213",
    age: 25,
    gender: "Male",
    address: "Manjalpur, Vadodara",
    bloodgroup: "B+"
  },
  {
    _id: "678a50000000000000000002",
    email: "neha@gmail.com",
    name: "Neha Shah",
    mobile: "9876543214",
    age: 30,
    gender: "Female",
    address: "Akota, Vadodara",
    bloodgroup: "O+"
  },
  {
    _id: "678a50000000000000000003",
    email: "raj@gmail.com",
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

    for (const { _id, email, ...patientData } of patients) {
      const user = await User.findOne({ email });

      if (!user) {
        console.warn(`Skipping patient profile; no user account found for ${email}.`);
        continue;
      }

      await Patient.findOneAndUpdate(
        { _id },
        { $set: { ...patientData, userid: user._id } },
        {
          upsert: true,
          new: true,
          runValidators: true,
          setDefaultsOnInsert: true
        }
      );
    }

    console.log("Patient profiles linked to user accounts successfully.");
  } catch (error) {
    console.error("Patient Seeder Error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedPatients();
