
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Ticket,
  CreditCard,
  Clock,
  Stethoscope,
  ArrowRight,
  UserRound,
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

  const [appointments, setAppointments] = useState([]);
  const [token, setToken] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const [appointmentResponse, tokenResponse, paymentResponse] =
        await Promise.all([
          api.get("/appointments/my-appointments"),
          api.get("/tokens/my-token"),
          api.get("/payments/my-history"),
        ]);

      const appointmentData =
        appointmentResponse.data?.data ||
        appointmentResponse.data;

      const tokenData =
        tokenResponse.data?.data ||
        tokenResponse.data;

      const paymentData =
        paymentResponse.data?.data ||
        paymentResponse.data;

      setAppointments(
        Array.isArray(appointmentData)
          ? appointmentData
          : appointmentData?.appointments || []
      );

      setToken(tokenData?.token || tokenData || null);

      setPayments(
        Array.isArray(paymentData)
          ? paymentData
          : paymentData?.payments || []
      );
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
    return <Loader message="Loading your dashboard..." />;
  }

  const upcomingAppointments = appointments.filter(
    (appointment) =>
      ["pending", "confirmed"].includes(appointment.status)
  );

  const paidPayments = payments.filter(
    (payment) => payment.status === "paid"
  );

  const totalPaid = paidPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const latestAppointments = [...appointments]
    .sort(
      (a, b) =>
        new Date(b.date || b.createdAt) -
        new Date(a.date || a.createdAt)
    )
    .slice(0, 5);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Patient Dashboard</h1>
          <p>
            Welcome back, {user?.name || "Patient"}!
            Manage your clinic visits here.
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

      <div className="patient-welcome-card">
        <div>
          <h2>Your Health, Our Priority</h2>
          <p>
            Book appointments, track your queue token, and
            manage your clinic visits easily.
          </p>

          <Link
            to="/patient/appointments/book"
            className="btn-primary"
          >
            Book Appointment <ArrowRight size={17} />
          </Link>
        </div>

        <Stethoscope size={75} />
      </div>

      <div className="dashboard-stats-grid">
        <div className="dashboard-stat-card stat-blue">
          <div className="stat-icon">
            <CalendarDays size={24} />
          </div>
          <div>
            <h3>{appointments.length}</h3>
            <p>Total Appointments</p>
          </div>
        </div>

        <div className="dashboard-stat-card stat-orange">
          <div className="stat-icon">
            <Clock size={24} />
          </div>
          <div>
            <h3>{upcomingAppointments.length}</h3>
            <p>Upcoming Appointments</p>
          </div>
        </div>

        <div className="dashboard-stat-card stat-purple">
          <div className="stat-icon">
            <Ticket size={24} />
          </div>
          <div>
            <h3>
              {token?.tokenNumber || token?.number || "—"}
            </h3>
            <p>My Current Token</p>
          </div>
        </div>

        <div className="dashboard-stat-card stat-green">
          <div className="stat-icon">
            <CreditCard size={24} />
          </div>
          <div>
            <h3>₹{totalPaid.toFixed(2)}</h3>
            <p>Total Payments</p>
          </div>
        </div>
      </div>

      <div className="patient-dashboard-grid">
        <div className="patient-dashboard-panel">
          <div className="panel-heading">
            <h3>Recent Appointments</h3>
            <Link to="/patient/appointments">
              View All <ArrowRight size={15} />
            </Link>
          </div>

          {latestAppointments.length > 0 ? (
            <div className="patient-appointment-list">
              {latestAppointments.map((appointment) => (
                <div
                  className="patient-appointment-item"
                  key={appointment._id || appointment.id}
                >
                  <div className="patient-appointment-icon">
                    <CalendarDays size={20} />
                  </div>

                  <div className="patient-appointment-info">
                    <strong>
                      {appointment.doctorId?.name ||
                        appointment.doctorName ||
                        "Doctor"}
                    </strong>
                    <span>
                      {formatDate(appointment.date)}{" "}
                      {appointment.time
                        ? `at ${formatTime(appointment.time)}`
                        : ""}
                    </span>
                  </div>

                  <StatusBadge status={appointment.status} />
                </div>
              ))}
            </div>
          ) : (
            <div className="patient-empty-state">
              <CalendarDays size={30} />
              <p>No appointments available.</p>
            </div>
          )}
        </div>

        <div className="patient-dashboard-panel">
          <div className="panel-heading">
            <h3>Quick Services</h3>
          </div>

          <div className="patient-quick-links">
            <Link to="/patient/doctors">
              <Stethoscope size={20} />
              <span>Find Doctors</span>
              <ArrowRight size={17} />
            </Link>

            <Link to="/patient/appointments/book">
              <CalendarDays size={20} />
              <span>Book Appointment</span>
              <ArrowRight size={17} />
            </Link>

            <Link to="/patient/tokens">
              <Ticket size={20} />
              <span>My Token</span>
              <ArrowRight size={17} />
            </Link>

            <Link to="/patient/payments">
              <CreditCard size={20} />
              <span>Payment History</span>
              <ArrowRight size={17} />
            </Link>

            <Link to="/patient/profile">
              <UserRound size={20} />
              <span>My Profile</span>
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
