
const mongoose = require("mongoose");
const Clinic = require("../models/Clinic");
require("dotenv").config();

const clinics = [
  {
    _id: "678a20000000000000000001",
    clinicname: "City Care Clinic",
    address: "Alkapuri Main Road",
    city: "Vadodara",
    mobile: "9898989898",
    email: "citycare@gmail.com",
    openingtime: "09:00 AM",
    closingtime: "08:00 PM"
  },
  {
    _id: "678a20000000000000000002",
    clinicname: "Health Plus Clinic",
    address: "Gotri Road",
    city: "Vadodara",
    mobile: "9898989899",
    email: "healthplus@gmail.com",
    openingtime: "10:00 AM",
    closingtime: "07:00 PM"
  }
];

const seedClinics = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    for (const clinic of clinics) {
      await Clinic.updateOne(
        { email: clinic.email },
        { $setOnInsert: clinic },
        { upsert: true }
      );
    }

    console.log("Clinics Seeded Successfully!");

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error("Clinic Seeder Error:", error);

    await mongoose.connection.close();
    process.exit(1);
  }
};

seedClinics();
