
// =====================================
// EMAIL VALIDATION
// =====================================

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return emailRegex.test(email);
};

// =====================================
// PASSWORD VALIDATION
// =====================================

export const validatePassword = (password) => {
  return password && password.length >= 8;
};

// =====================================
// MOBILE NUMBER VALIDATION
// =====================================

export const validateMobile = (mobile) => {
  const mobileRegex = /^[6-9]\d{9}$/;

  return mobileRegex.test(mobile);
};

// =====================================
// NAME VALIDATION
// =====================================

export const validateName = (name) => {
  const nameRegex = /^[a-zA-Z\s]{2,50}$/;

  return nameRegex.test(name.trim());
};

// =====================================
// AGE VALIDATION
// =====================================

export const validateAge = (age) => {
  const numericAge = Number(age);

  return (
    age !== "" &&
    age !== null &&
    age !== undefined &&
    Number.isInteger(numericAge) &&
    numericAge >= 0 &&
    numericAge <= 120
  );
};

// =====================================
// REQUIRED FIELD VALIDATION
// =====================================

export const validateRequired = (value) => {
  return (
    value !== null &&
    value !== undefined &&
    String(value).trim() !== ""
  );
};

// =====================================
// GENDER VALIDATION
// =====================================

export const validateGender = (gender) => {
  const validGenders = ["Male", "Female", "Other"];

  return validGenders.includes(gender);
};

// =====================================
// BLOOD GROUP VALIDATION
// =====================================

export const validateBloodGroup = (bloodGroup) => {
  const validGroups = [
    "A+",
    "A-",
    "B+",
    "B-",
    "O+",
    "O-",
    "AB+",
    "AB-",
  ];

  return validGroups.includes(bloodGroup);
};

// =====================================
// FEES VALIDATION
// =====================================

export const validateFees = (fees) => {
  const numericFees = Number(fees);

  return (
    fees !== "" &&
    fees !== null &&
    fees !== undefined &&
    Number.isFinite(numericFees) &&
    numericFees >= 0
  );
};

// =====================================
// DATE VALIDATION
// =====================================

export const validateDate = (date) => {
  if (!date) return false;

  const parsedDate = new Date(`${date}T00:00:00`);

  return !isNaN(parsedDate.getTime());
};

// =====================================
// TIME VALIDATION
// =====================================

export const validateTime = (time) => {
  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

  return timeRegex.test(time);
};

// =====================================
// CONFIRM PASSWORD VALIDATION
// =====================================

export const validateConfirmPassword = (
  password,
  confirmPassword
) => {
  return (
    password === confirmPassword &&
    password.length > 0
  );
};
