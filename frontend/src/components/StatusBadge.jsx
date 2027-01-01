
function StatusBadge({ status, type = "default" }) {
  if (!status) return null;

  const normalizedStatus = String(status)
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, "-");

  const statusLabels = {
    pending: "Pending",
    confirmed: "Confirmed",
    cancelled: "Cancelled",
    completed: "Completed",
    waiting: "Waiting",
    called: "Called",
    "in-progress": "In Progress",
    skipped: "Skipped",
    paid: "Paid",
    failed: "Failed",
    refunded: "Refunded",
    available: "Available",
    unavailable: "Unavailable",
    active: "Active",
    inactive: "Inactive",
  };

  const statusClass = [
    "status-badge",
    `status-${normalizedStatus}`,
    `status-type-${type}`,
  ].join(" ");

  const label =
    statusLabels[normalizedStatus] ||
    normalizedStatus
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  return (
    <span className={statusClass}>
      {label}
    </span>
  );
}

export default StatusBadge;
