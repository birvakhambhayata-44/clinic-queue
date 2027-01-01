
import { useEffect, useState } from "react";
import {
  Users,
  Stethoscope,
  CalendarDays,
  Building2,
  IndianRupee,
  RefreshCw,
  TrendingUp,
} from "lucide-react";

import { getDashboardReport } from "../../../services/reportService";
import Loader from "../../../components/Loader";

function DashboardReport() {
  const [report, setReport] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getDashboardReport();
      const data = response.data?.data || response.data || {};

      setReport(data);
    } catch (err) {
      setError(
        err?.message || "Unable to load dashboard report."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  if (loading) {
    return <Loader message="Loading dashboard report..." />;
  }

  const stats = [
    {
      title: "Total Patients",
      value: report.totalPatients ?? 0,
      icon: Users,
      color: "blue",
    },
    {
      title: "Total Doctors",
      value: report.totalDoctors ?? 0,
      icon: Stethoscope,
      color: "green",
    },
    {
      title: "Total Clinics",
      value: report.totalClinics ?? 0,
      icon: Building2,
      color: "purple",
    },
    {
      title: "Total Appointments",
      value: report.totalAppointments ?? 0,
      icon: CalendarDays,
      color: "orange",
    },
    {
      title: "Today's Appointments",
      value: report.todayAppointments ?? 0,
      icon: CalendarDays,
      color: "pink",
    },
    {
      title: "Total Revenue",
      value: `₹${Number(report.totalRevenue ?? 0).toLocaleString("en-IN")}`,
      icon: IndianRupee,
      color: "teal",
    },
  ];

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Dashboard Report</h1>
          <p>Overview of clinic management performance.</p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={fetchReport}
        >
          <RefreshCw size={16} />
          Refresh Report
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
            <div
              className="report-stat-card"
              key={item.title}
            >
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

      <div className="report-info-card">
        <div className="report-info-icon">
          <TrendingUp size={24} />
        </div>

        <div>
          <h3>Clinic Performance Overview</h3>
          <p>
            This report provides a summary of registered patients,
            available doctors, clinics, appointments and revenue.
          </p>
        </div>
      </div>

    </div>
  );
}

export default DashboardReport;
