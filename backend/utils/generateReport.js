
const fs = require("fs");
const path = require("path");

const generateCSVReport = (filename, headers, rows) => {
  const reportsDirectory = path.join(__dirname, "../uploads/reports");

  if (!fs.existsSync(reportsDirectory)) {
    fs.mkdirSync(reportsDirectory, { recursive: true });
  }

  const escapeCSV = (value) => {
    if (value === null || value === undefined) return "";

    const text = String(value).replace(/"/g, '""');
    return `"${text}"`;
  };

  const csvContent = [
    headers.map(escapeCSV).join(","),
    ...rows.map(row => row.map(escapeCSV).join(","))
  ].join("\n");

  const filePath = path.join(reportsDirectory, filename);

  fs.writeFileSync(filePath, csvContent, "utf8");

  return filePath;
};

module.exports = generateCSVReport;
