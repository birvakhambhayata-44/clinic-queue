
import { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
} from "lucide-react";

import { getAppointmentReport } from "../../../services/reportService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { formatDate } from "../../../utils/formatDate";

function AppointmentReport() {
  const [report, setReport] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAppointmentReport();
      const data = response.data?.data || response.data || {};

      setReport(data);
    } catch (err) {
      setError(
        err?.message || "Unable to load appointment report."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  if (loading) {
    return <Loader message="Loading appointment report..." />;
  }

  const totalAppointments = Number(report.totalAppointments || 0);
  const pending = Number(report.pendingAppointments || 0);
  const confirmed = Number(report.confirmedAppointments || 0);
  const completed = Number(report.completedAppointments || 0);
  const cancelled = Number(report.cancelledAppointments || 0);

  const stats = [
    {
      title: "Total Appointments",
      value: totalAppointments,
      icon: CalendarDays,
      color: "blue",
    },
    {
      title: "Pending",
      value: pending,
      icon: Clock,
      color: "orange",
    },
    {
      title: "Confirmed",
      value: confirmed,
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Completed",
      value: completed,
      icon: CheckCircle,
      color: "purple",
    },
    {
      title: "Cancelled",
      value: cancelled,
      icon: XCircle,
      color: "red",
    },
  ];

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Appointment Report</h1>
          <p>Analyze clinic appointment statistics.</p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={fetchReport}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <div className="report-stats-grid">

        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="report-stat-card" key={item.title}>
              <div className={`report-stat-icon ${item.color}`}>
                <Icon size={23} />
              </div>

              <div>
                <p>{item.title}</p>
                <h2>{item.value}</h2>
              </div>
            </div>
          );
        })}

      </div>

      <div className="appointment-report-card">
        <h3>Appointment Status Summary</h3>

        {stats.slice(1).map((item) => {
          const percentage =
            totalAppointments > 0
              ? (item.value / totalAppointments) * 100
              : 0;

          return (
            <div className="appointment-progress-item" key={item.title}>
              <div className="appointment-progress-header">
                <span>{item.title}</span>
                <strong>
                  {item.value} ({percentage.toFixed(1)}%)
                </strong>
              </div>

              <div className="appointment-progress-track">
                <div
                  className={`appointment-progress-fill ${item.color}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {report.startDate && report.endDate && (
        <p className="report-date-range">
          Report period: {formatDate(report.startDate)} –{" "}
          {formatDate(report.endDate)}
        </p>
      )}

    </div>
  );
}

export default AppointmentReport;
