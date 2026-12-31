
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
    role: "admin",
    isactive: true,
    createdat: new Date("2026-12-20T09:00:00Z")
  },
  {
    _id: "678a10000000000000000002",
    name: "Riya Patel",
    email: "reception@gmail.com",
    password: "Reception@123",
    mobile: "9876543211",
    role: "receptionist",
    isactive: true,
    createdat: new Date("2026-12-20T09:30:00Z")
  },
  {
    _id: "678a10000000000000000003",
    name: "Dr. Rahul Shah",
    email: "rahul@gmail.com",
    password: "Doctor@123",
    mobile: "9876543212",
    role: "doctor",
    isactive: true,
    createdat: new Date("2026-12-20T10:00:00Z")
  },
  {
    _id: "678a10000000000000000004",
    name: "Amit Patel",
    email: "amit@gmail.com",
    password: "Patient@123",
    mobile: "9876543213",
    role: "patient",
    isactive: true,
    createdat: new Date("2026-12-20T10:30:00Z")
  }
];

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    for (const user of users) {
      const hashedPassword = await bcrypt.hash(user.password, 10);

      await User.updateOne(
        { email: user.email },
        {
          $setOnInsert: {
            ...user,
            password: hashedPassword
          }
        },
        { upsert: true }
      );
    }

    console.log("Users Seeded Successfully!");

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error("Seeder Error:", error);

    await mongoose.connection.close();
    process.exit(1);
  }
};

seedUsers();
