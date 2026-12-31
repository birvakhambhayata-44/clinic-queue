
const getToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

// Get Tomorrow's Date
const getTomorrow = () => {
  const tomorrow = getToday();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow;
};

// Get Start of Day
const getStartOfDay = (date) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start;
};

// Get End of Day
const getEndOfDay = (date) => {
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return end;
};

// Format Date
const formatDate = (date) => {
  if (!date || Number.isNaN(new Date(date).getTime())) {
    return "";
  }

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });
};

// Format Date and Time
const formatDateTime = (date) => {
  if (!date || Number.isNaN(new Date(date).getTime())) {
    return "";
  }

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  });
};

// Check Whether Date Is in the Past
const isPastDate = (date) => {
  return new Date(date).getTime() < Date.now();
};

// Check Whether Date Is Today
const isToday = (date) => {
  const selectedDate = new Date(date);

  return (
    selectedDate.getDate() === new Date().getDate() &&
    selectedDate.getMonth() === new Date().getMonth() &&
    selectedDate.getFullYear() === new Date().getFullYear()
  );
};

// Check Whether Date Is Valid
const isValidDate = (date) => {
  return !Number.isNaN(new Date(date).getTime());
};

// Check Whether Two Dates Are on the Same Day
const isSameDay = (date1, date2) => {
  const first = new Date(date1);
  const second = new Date(date2);

  return (
    first.getDate() === second.getDate() &&
    first.getMonth() === second.getMonth() &&
    first.getFullYear() === second.getFullYear()
  );
};

// Check Whether Appointment Date Is Valid
const validateAppointmentDate = (date) => {
  if (!isValidDate(date)) {
    return {
      valid: false,
      message: "Invalid appointment date."
    };
  }

  if (isPastDate(date)) {
    return {
      valid: false,
      message: "Appointment date cannot be in the past."
    };
  }

  return {
    valid: true,
    message: "Appointment date is valid."
  };
};

module.exports = {
  getToday,
  getTomorrow,
  getStartOfDay,
  getEndOfDay,
  formatDate,
  formatDateTime,
  isPastDate,
  isToday,
  isValidDate,
  isSameDay,
  validateAppointmentDate
};
