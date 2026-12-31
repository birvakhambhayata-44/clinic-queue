
const mongoose = require("mongoose");
const Payment = require("../models/Payment");
require("dotenv").config();

const payments = [
  {
    _id: "678a80000000000000000001",
    appointmentid: "678a60000000000000000001",
    patientid: "678a50000000000000000001",
    amount: 700,
    paymentmethod: "UPI",
    paymentstatus: "paid",
    paidAt: new Date("2026-12-28T09:00:00Z")
  },
  {
    _id: "678a80000000000000000002",
    appointmentid: "678a60000000000000000002",
    patientid: "678a50000000000000000002",
    amount: 500,
    paymentmethod: "Cash",
    paymentstatus: "paid",
    paidAt: new Date("2026-12-28T09:15:00Z")
  },
  {
    _id: "678a80000000000000000003",
    appointmentid: "678a60000000000000000003",
    patientid: "678a50000000000000000003",
    amount: 400,
    paymentmethod: "UPI",
    paymentstatus: "pending",
    paidAt: null
  }
];

const seedPayments = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    for (const payment of payments) {
      await Payment.updateOne(
        { _id: payment._id },
        { $setOnInsert: payment },
        { upsert: true }
      );
    }

    console.log("Payments Seeded Successfully!");

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error("Payment Seeder Error:", error);

    await mongoose.connection.close();
    process.exit(1);
  }
};

seedPayments();
