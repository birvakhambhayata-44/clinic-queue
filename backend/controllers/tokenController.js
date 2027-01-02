
const Token = require("../models/Token");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");

// Generate Patient Token
const generatePatientToken = async (req, res) => {
  try {
    const { appointmentid } = req.body;

    const appointment = await Appointment.findById(appointmentid);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (["cancelled", "completed"].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot generate a token for a ${appointment.status} appointment.`,
      });
    }

    const existingToken = await Token.findOne({ appointmentid });

    if (existingToken) {
      return res.status(200).json({
        success: true,
        message: "A token already exists for this appointment.",
        alreadyExists: true,
        data: existingToken,
      });
    }

    const startOfDay = new Date(appointment.date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(appointment.date);
    endOfDay.setHours(23, 59, 59, 999);

    const lastToken = await Token.findOne({
      doctorid: appointment.doctorid,
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
    }).sort({ tokenNo: -1 });

    const tokenNo = lastToken ? lastToken.tokenNo + 1 : 1;

    const token = await Token.create({
      appointmentid: appointment._id,
      doctorid: appointment.doctorid,
      date: appointment.date,
      tokenNo,
      status: "waiting",
    });

    res.status(201).json({
      success: true,
      message: "Patient token generated successfully.",
      data: token,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Tokens
const getAllTokens = async (req, res) => {
  try {
    const tokens = await Token.find()
      .populate({
        path: "appointmentid",
        populate: {
          path: "patientid",
          select: "name mobile age",
        },
      })
      .populate("doctorid", "name specialization")
      .sort({ date: 1, tokenNo: 1 });

    res.status(200).json({
      success: true,
      count: tokens.length,
      data: tokens,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get My Token - Patient
const getMyToken = async (req, res) => {
  try {
    const patient = await Patient.findOne({
      userid: req.user._id,
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    const appointmentIds = await Appointment.find({
      patientid: patient._id,
    }).distinct("_id");

    const tokens = await Token.find({
      appointmentid: { $in: appointmentIds },
    })
      .populate("appointmentid", "date status reason")
      .populate("doctorid", "name specialization")
      .sort({ date: 1, tokenNo: 1 });

    res.status(200).json({
      success: true,
      count: tokens.length,
      data: tokens,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Doctor Queue
const getDoctorQueue = async (req, res) => {
  try {
    let doctorId = req.params.doctorid || req.query.doctorId || req.query.doctorid;

    if (req.user.role === "doctor") {
      const doctor = await Doctor.findOne({
        userid: req.user._id,
      });

      if (!doctor) {
        return res.status(404).json({
          success: false,
          message: "Doctor profile not found.",
        });
      }

      doctorId = doctor._id;
    }

    const { date } = req.query;
    const selectedDate = date ? new Date(date) : new Date();

    if (Number.isNaN(selectedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid date.",
      });
    }

    const startOfDay = new Date(selectedDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(selectedDate);
    endOfDay.setHours(23, 59, 59, 999);

    const tokenFilter = {
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
    };

    if (doctorId) tokenFilter.doctorid = doctorId;

    const tokens = await Token.find(tokenFilter)
      .populate({
        path: "appointmentid",
        populate: {
          path: "patientid",
          select: "name mobile age gender",
        },
      })
      .sort({ tokenNo: 1 });

    res.status(200).json({
      success: true,
      count: tokens.length,
      data: tokens,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Call Next Patient - Doctor
const callNextPatient = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({
      userid: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found.",
      });
    }

    const { date } = req.body;
    const selectedDate = date ? new Date(date) : new Date();

    if (Number.isNaN(selectedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid date.",
      });
    }

    const startOfDay = new Date(selectedDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(selectedDate);
    endOfDay.setHours(23, 59, 59, 999);

    const nextToken = await Token.findOne({
      doctorid: doctor._id,
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      status: "waiting",
    }).sort({ tokenNo: 1 });

    if (!nextToken) {
      return res.status(404).json({
        success: false,
        message: "No waiting patients in the queue.",
      });
    }

    nextToken.status = "called";
    nextToken.calledAt = new Date();

    await nextToken.save();

    res.status(200).json({
      success: true,
      message: "Next patient called successfully.",
      data: nextToken,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Token Status
const updateTokenStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "waiting",
      "called",
      "completed",
      "skipped",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid token status.",
      });
    }

    const token = await Token.findById(req.params.id);

    if (!token) {
      return res.status(404).json({
        success: false,
        message: "Token not found.",
      });
    }

    if (req.user.role === "doctor") {
      const doctor = await Doctor.findOne({
        userid: req.user._id,
      });

      if (
        !doctor ||
        token.doctorid.toString() !== doctor._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You cannot update another doctor's token.",
        });
      }
    }

    token.status = status;

    if (status === "called") {
      token.calledAt = new Date();
    }

    if (status === "completed") {
      token.completedAt = new Date();

      await Appointment.findByIdAndUpdate(
        token.appointmentid,
        { status: "completed" }
      );
    }

    await token.save();

    res.status(200).json({
      success: true,
      message: "Token status updated successfully.",
      data: token,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  generatePatientToken,
  getAllTokens,
  getMyToken,
  getDoctorQueue,
  callNextPatient,
  updateTokenStatus,
};
