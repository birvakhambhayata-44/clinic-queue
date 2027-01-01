
// =====================================
// FORMAT DATE
// =====================================

export const formatDate = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (isNaN(parsedDate.getTime())) return "Invalid Date";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// =====================================
// FORMAT TIME
// =====================================

export const formatTime = (time) => {
  if (!time) return "N/A";

  // Handle 12-hour time strings
  if (/^\d{1,2}:\d{2}\s?(AM|PM)$/i.test(time)) {
    return time.toUpperCase();
  }

  const parsedTime = new Date(time);

  if (isNaN(parsedTime.getTime())) return "Invalid Time";

  return parsedTime.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

// =====================================
// FORMAT DATE AND TIME
// =====================================

export const formatDateTime = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (isNaN(parsedDate.getTime())) return "Invalid Date";

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

// =====================================
// GET TODAY'S DATE
// =====================================

export const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// =====================================
// FORMAT CURRENCY
// =====================================

export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || amount === "") {
    return "N/A";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
};

// =====================================
// GET DAY NAME
// =====================================

export const getDayName = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (isNaN(parsedDate.getTime())) return "Invalid Date";

  return parsedDate.toLocaleDateString("en-IN", {
    weekday: "long",
  });
};
