
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  CalendarDays,
  Clock,
  CheckCircle,
  Stethoscope,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import api from "../../../services/api";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { formatDate, formatTime } from "../../../utils/formatDate";
import { useAuth } from "../../../hooks/useAuth";
import { useNotification } from "../../../context/NotificationContext";

function Dashboard() {
  const { user } = useAuth();
  const { showNotification } = useNotification();

  const [stats, setStats] = useState({
    totalAppointments: 0,
    todayAppointments: 0,
    waitingPatients: 0,
    completedConsultations: 0,
  });

  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const response = await api.get("/doctors/dashboard");
      const data = response.data?.data || response.data;

      setStats({
        totalAppointments: data.totalAppointments || 0,
        todayAppointments: data.todayAppointments || 0,
        waitingPatients: data.waitingPatients || 0,
        completedConsultations:
          data.completedConsultations || 0,
      });

      setQueue(data.queue || data.tokens || []);
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load dashboard information.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading doctor dashboard..." />;
  }

  const statCards = [
    {
      title: "Total Appointments",
      value: stats.totalAppointments,
      icon: <CalendarDays size={24} />,
      color: "blue",
    },
    {
      title: "Today's Appointments",
      value: stats.todayAppointments,
      icon: <Stethoscope size={24} />,
      color: "purple",
    },
    {
      title: "Waiting Patients",
      value: stats.waitingPatients,
      icon: <Clock size={24} />,
      color: "orange",
    },
    {
      title: "Completed Consultations",
      value: stats.completedConsultations,
      icon: <CheckCircle size={24} />,
      color: "green",
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Doctor Dashboard</h1>
          <p>
            Welcome back, Dr. {user?.name || "Doctor"}.
            Here is your clinic overview.
          </p>
        </div>

        <button
          className="btn-secondary"
          onClick={fetchDashboard}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="dashboard-stats-grid">
        {statCards.map((stat) => (
          <div
            className="dashboard-stat-card"
            key={stat.title}
          >
            <div className={`stat-icon ${stat.color}`}>
              {stat.icon}
            </div>

            <div>
              <p>{stat.title}</p>
              <h2>{stat.value}</h2>
            </div>
          </div>
        ))}
      </div>

      <div className="doctor-welcome-card">
        <div>
          <h2>Your Daily Patient Queue</h2>
          <p>
            Manage your patients and keep track of consultations.
          </p>
        </div>

        <Link to="/doctor/queue" className="btn-primary">
          View My Queue
          <ArrowRight size={17} />
        </Link>
      </div>

      <div className="dashboard-section">
        <div className="dashboard-section-header">
          <h2>Today's Queue</h2>

          <Link to="/doctor/queue">
            View All <ArrowRight size={16} />
          </Link>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Token No.</th>
                <th>Patient Name</th>
                <th>Appointment Time</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {queue.length > 0 ? (
                queue.slice(0, 5).map((token) => (
                  <tr key={token._id || token.id}>
                    <td>
                      <strong>
                        {token.tokenNo ||
                          token.tokenNumber ||
                          token.number ||
                          "N/A"}
                      </strong>
                    </td>

                    <td>
                      {token.appointmentid?.patientid?.name ||
                        token.patientId?.name ||
                        token.patientName ||
                        "N/A"}
                    </td>

                    <td>
                      {(() => {
                        const appointmentDate = token.appointmentid?.date || token.date || token.time;
                        return appointmentDate ? formatTime(appointmentDate) : "N/A";
                      })()}
                    </td>

                    <td>
                      <StatusBadge
                        status={token.status || "waiting"}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="empty-table">
                    No patients in today's queue.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="doctor-dashboard-links">
        <Link to="/doctor/schedule" className="doctor-dashboard-link">
          <CalendarDays size={22} />
          <div>
            <h3>My Schedule</h3>
            <p>View your working schedule.</p>
          </div>
          <ArrowRight size={18} />
        </Link>

        <Link to="/doctor/patients" className="doctor-dashboard-link">
          <Users size={22} />
          <div>
            <h3>Patient Records</h3>
            <p>View patient information.</p>
          </div>
          <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
}

export default Dashboard;
