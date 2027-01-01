
import { useEffect, useState } from "react";
import {
  Users,
  Stethoscope,
  CalendarDays,
  Building2,
  CreditCard,
  Clock,
  TrendingUp,
} from "lucide-react";

import api from "../../../services/api";
import Loader from "../../../components/Loader";
import { formatCurrency } from "../../../utils/formatDate";

function Dashboard() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalClinics: 0,
    totalAppointments: 0,
    todayAppointments: 0,
    totalRevenue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/reports/dashboard");

        const data = response.data?.data || response.data || {};

        setStats((previous) => ({
          ...previous,
          ...data,
        }));
      } catch (err) {
        setError(
          err?.message || "Unable to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const dashboardCards = [
    {
      title: "Total Patients",
      value: stats.totalPatients,
      icon: Users,
      color: "blue",
    },
    {
      title: "Total Doctors",
      value: stats.totalDoctors,
      icon: Stethoscope,
      color: "green",
    },
    {
      title: "Total Clinics",
      value: stats.totalClinics,
      icon: Building2,
      color: "purple",
    },
    {
      title: "Total Appointments",
      value: stats.totalAppointments,
      icon: CalendarDays,
      color: "orange",
    },
    {
      title: "Today's Appointments",
      value: stats.todayAppointments,
      icon: Clock,
      color: "pink",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(stats.totalRevenue),
      icon: CreditCard,
      color: "teal",
    },
  ];

  if (loading) {
    return <Loader message="Loading admin dashboard..." />;
  }

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Overview of your clinic management system.</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <div className="dashboard-stats-grid">
        {dashboardCards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="dashboard-stat-card" key={card.title}>
              <div className={`stat-icon stat-${card.color}`}>
                <Icon size={25} />
              </div>

              <div className="stat-info">
                <p>{card.title}</p>
                <h2>{card.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-welcome-card">
        <div>
          <h2>Welcome, Admin!</h2>
          <p>
            Manage doctors, clinics, patients, appointments and
            payments from your dashboard.
          </p>
        </div>

        <TrendingUp size={42} />
      </div>

    </div>
  );
}

export default Dashboard;
