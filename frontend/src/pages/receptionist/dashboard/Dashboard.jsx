
import { useEffect, useState } from "react";
import {
  Users,
  CalendarDays,
  Ticket,
  IndianRupee,
  Clock,
  CheckCircle,
} from "lucide-react";

import api from "../../../services/api";
import Loader from "../../../components/Loader";
import { formatCurrency } from "../../../utils/formatDate";

function Dashboard() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    waitingTokens: 0,
    completedAppointments: 0,
    todayRevenue: 0,
    pendingAppointments: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reports/receptionist-dashboard");

      const data = response.data?.data || response.data || {};

      setStats((prev) => ({
        ...prev,
        ...data,
      }));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading receptionist dashboard..." />;
  }

  const dashboardCards = [
    {
      title: "Total Patients",
      value: stats.totalPatients,
      icon: Users,
      color: "blue",
    },
    {
      title: "Today's Appointments",
      value: stats.todayAppointments,
      icon: CalendarDays,
      color: "green",
    },
    {
      title: "Waiting Tokens",
      value: stats.waitingTokens,
      icon: Ticket,
      color: "orange",
    },
    {
      title: "Completed Appointments",
      value: stats.completedAppointments,
      icon: CheckCircle,
      color: "purple",
    },
    {
      title: "Today's Revenue",
      value: formatCurrency(stats.todayRevenue),
      icon: IndianRupee,
      color: "pink",
    },
    {
      title: "Pending Appointments",
      value: stats.pendingAppointments,
      icon: Clock,
      color: "red",
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Receptionist Dashboard</h1>
          <p>
            Welcome! Manage patients, appointments, tokens and payments.
          </p>
        </div>
      </div>

      {error && <div className="alert-danger">{error}</div>}

      <div className="dashboard-stats-grid">
        {dashboardCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              className={`dashboard-stat-card stat-${card.color}`}
              key={card.title}
            >
              <div className="stat-icon">
                <Icon size={25} />
              </div>

              <div className="stat-content">
                <p>{card.title}</p>
                <h3>{card.value}</h3>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-welcome-card">
        <h2>Receptionist Activities</h2>
        <p>
          Use the sidebar to register patients, book appointments,
          generate tokens, manage the queue and collect payments.
        </p>
      </div>
    </div>
  );
}

export default Dashboard;
