
const mongoose = require("mongoose");
const Token = require("../models/Token");
require("dotenv").config();

const tokens = [
  {
    _id: "678a70000000000000000001",
    appointmentid: "678a60000000000000000001",
    doctorid: "678a30000000000000000001",
    date: new Date("2026-12-28"),
    tokenNo: 1,
    status: "waiting",
    calledAt: null,
    completedAt: null
  },
  {
    _id: "678a70000000000000000002",
    appointmentid: "678a60000000000000000002",
    doctorid: "678a30000000000000000002",
    date: new Date("2026-12-28"),
    tokenNo: 1,
    status: "called",
    calledAt: new Date("2026-12-28T09:30:00Z"),
    completedAt: null
  },
  {
    _id: "678a70000000000000000003",
    appointmentid: "678a60000000000000000003",
    doctorid: "678a30000000000000000003",
    date: new Date("2026-12-29"),
    tokenNo: 1,
    status: "waiting",
    calledAt: null,
    completedAt: null
  }
];

const seedTokens = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    for (const token of tokens) {
      await Token.updateOne(
        { _id: token._id },
        { $setOnInsert: token },
        { upsert: true }
      );
    }

    console.log("Tokens Seeded Successfully!");

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error("Token Seeder Error:", error);

    await mongoose.connection.close();
    process.exit(1);
  }
};

seedTokens();
