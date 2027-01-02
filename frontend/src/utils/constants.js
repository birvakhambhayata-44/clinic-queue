
// =====================================
// USER ROLES
// =====================================

export const ROLES = {
  ADMIN: "admin",
  RECEPTIONIST: "receptionist",
  DOCTOR: "doctor",
  PATIENT: "patient",
};

// =====================================
// APPOINTMENT STATUS
// =====================================

export const APPOINTMENT_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
};

// =====================================
// TOKEN STATUS
// =====================================

export const TOKEN_STATUS = {
  WAITING: "waiting",
  CALLED: "called",
  IN_PROGRESS: "in-progress",
  COMPLETED: "completed",
  SKIPPED: "skipped",
};

// =====================================
// PAYMENT STATUS
// =====================================

export const PAYMENT_STATUS = {
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed",
  REFUNDED: "refunded",
};

// =====================================
// PAYMENT METHODS
// =====================================

export const PAYMENT_METHODS = [
  "Cash",
  "UPI",
  "Card",
  "Net Banking",
];

// =====================================
// GENDER OPTIONS
// =====================================

export const GENDER_OPTIONS = [
  "Male",
  "Female",
  "Other",
];

// =====================================
// BLOOD GROUP OPTIONS
// =====================================

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "O+",
  "O-",
  "AB+",
  "AB-",
];

// =====================================
// DAYS OF WEEK
// =====================================

export const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

// =====================================
// USER ROLE LABELS
// =====================================

export const ROLE_LABELS = {
  admin: "Admin",
  receptionist: "Receptionist",
  doctor: "Doctor",
  patient: "Patient",
};

// =====================================
// PAGINATION
// =====================================

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;

// =====================================
// CURRENCY
// =====================================

export const CURRENCY = "INR";
export const CURRENCY_SYMBOL = "₹";

// =====================================
// APPLICATION NAME
// =====================================

export const APP_NAME = "Clinic Queue Management System";
