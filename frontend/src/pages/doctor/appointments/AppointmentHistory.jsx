
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Search,
  RefreshCw,
  Users,
  CheckCircle,
  Clock,
} from "lucide-react";

import { getDoctorAppointments } from "../../../services/appointmentService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import {
  formatDate,
  formatTime,
} from "../../../utils/formatDate";
import { useNotification } from "../../../context/NotificationContext";

function AppointmentHistory() {
  const { showNotification } = useNotification();

  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);

      const response = await getDoctorAppointments();
      const data = response.data?.data || response.data;

      setAppointments(
        Array.isArray(data)
          ? data
          : data?.appointments || []
      );
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load appointment history.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredAppointments = appointments.filter((appointment) => {
    const patientName =
      appointment.patientId?.name ||
      appointment.patientName ||
      "";

    const query = search.toLowerCase();

    const matchesSearch =
      patientName.toLowerCase().includes(query) ||
      String(appointment._id || "")
        .toLowerCase()
        .includes(query);

    const matchesStatus =
      statusFilter === "all" ||
      appointment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const completedCount = appointments.filter(
    (appointment) => appointment.status === "completed"
  ).length;

  const pendingCount = appointments.filter(
    (appointment) =>
      appointment.status === "pending" ||
      appointment.status === "confirmed"
  ).length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Appointment History</h1>
          <p>View your scheduled and previous appointments.</p>
        </div>

        <button
          className="btn-secondary"
          onClick={fetchAppointments}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="queue-summary-grid">
        <div className="queue-summary-card">
          <CalendarDays size={23} />
          <div>
            <h3>{appointments.length}</h3>
            <p>Total Appointments</p>
          </div>
        </div>

        <div className="queue-summary-card">
          <Clock size={23} />
          <div>
            <h3>{pendingCount}</h3>
            <p>Upcoming / Pending</p>
          </div>
        </div>

        <div className="queue-summary-card">
          <CheckCircle size={23} />
          <div>
            <h3>{completedCount}</h3>
            <p>Completed</p>
          </div>
        </div>

        <div className="queue-summary-card">
          <Users size={23} />
          <div>
            <h3>
              {new Set(
                appointments.map((appointment) =>
                  appointment.patientId?._id ||
                  appointment.patientId
                )
              ).size}
            </h3>
            <p>Patients</p>
          </div>
        </div>
      </div>

      <div className="appointment-filter-row">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by patient name or appointment ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <Loader message="Loading appointment history..." />
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Appointment ID</th>
                <th>Patient</th>
                <th>Date</th>
                <th>Time</th>
                <th>Fees</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((appointment) => (
                  <tr key={appointment._id || appointment.id}>
                    <td>
                      {String(
                        appointment._id || appointment.id
                      ).slice(-8)}
                    </td>

                    <td>
                      {appointment.patientId?.name ||
                        appointment.patientName ||
                        "N/A"}
                    </td>

                    <td>
                      {formatDate(appointment.date)}
                    </td>

                    <td>
                      {appointment.time
                        ? formatTime(appointment.time)
                        : "N/A"}
                    </td>

                    <td>
                      ₹{Number(appointment.fees || 0).toFixed(2)}
                    </td>

                    <td>
                      <StatusBadge
                        status={appointment.status || "pending"}
                      />
                    </td>

                    <td>
                      <Link
                        to={`/doctor/appointments/${appointment._id || appointment.id}`}
                        className="btn-sm btn-view"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="empty-table">
                    No appointments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AppointmentHistory;
