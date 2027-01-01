
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
require("dotenv").config();

const users = [
  {
    _id: "678a10000000000000000001",
    name: "Admin",
    email: "admin@gmail.com",
    password: "Admin@123",
    mobile: "9876543210",
    role: "admin"
  },
  {
    _id: "678a10000000000000000002",
    name: "Riya Patel",
    email: "reception@gmail.com",
    password: "Reception@123",
    mobile: "9876543211",
    role: "receptionist"
  },
  {
    _id: "678a10000000000000000003",
    name: "Dr. Rahul Shah",
    email: "rahul@gmail.com",
    password: "Doctor@123",
    mobile: "9876543212",
    role: "doctor"
  },
  {
    _id: "678a10000000000000000004",
    name: "Amit Patel",
    email: "amit@gmail.com",
    password: "Patient@123",
    mobile: "9876543213",
    role: "patient"
  }
];

const seedUsers = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    for (const user of users) {
      const hashedPassword = await bcrypt.hash(user.password, 10);

      await User.findOneAndUpdate(
        { email: user.email },
        {
          $set: {
            name: user.name,
            password: hashedPassword,
            mobile: user.mobile,
            role: user.role,
            isactive: true
          },
          $setOnInsert: {
            _id: user._id,
            email: user.email,
            createdat: new Date()
          }
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
          setDefaultsOnInsert: true
        }
      );

      console.log(`${user.role} account created/updated`);
    }

    console.log("All users seeded successfully!");

  } catch (error) {
    console.error("Seeder Error:", error.message);

  } finally {
    await mongoose.disconnect();
  }
};

seedUsers();
