
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  Search,
  Eye,
  XCircle,
  RefreshCw,
} from "lucide-react";

import {
  getMyAppointments,
  cancelAppointment,
} from "../../../services/appointmentService";

import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import ConfirmDialog from "../../../components/ConfirmDialog";
import { useNotification } from "../../../context/NotificationContext";
import { formatDate, formatTime } from "../../../utils/formatDate";

function MyAppointments() {
  const { showNotification } = useNotification();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);

      const response = await getMyAppointments();
      const data = response.data?.data || response.data;

      setAppointments(
        Array.isArray(data)
          ? data
          : data?.appointments || []
      );
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load appointments.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!selectedAppointment) return;

    try {
      setCancelling(true);

      const id =
        selectedAppointment._id || selectedAppointment.id;

      await cancelAppointment(id);

      showNotification(
        "Appointment cancelled successfully.",
        "success"
      );

      setSelectedAppointment(null);
      await fetchAppointments();
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to cancel appointment.",
        "error"
      );
    } finally {
      setCancelling(false);
    }
  };

  const filteredAppointments = appointments.filter((appointment) => {
    const doctorName =
      appointment.doctorId?.name ||
      appointment.doctor?.name ||
      "";

    const query = search.toLowerCase();

    const matchesSearch =
      doctorName.toLowerCase().includes(query) ||
      String(appointment._id || "").toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "all" ||
      appointment.status?.toLowerCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return <Loader message="Loading your appointments..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>My Appointments</h1>
          <p>View and manage your appointments.</p>
        </div>

        <div className="header-actions">
          <button
            className="btn-secondary"
            onClick={fetchAppointments}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <Link
            to="/patient/appointments/book"
            className="btn-primary"
          >
            <CalendarDays size={17} />
            Book Appointment
          </Link>
        </div>
      </div>

      <div className="appointment-filter-row">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by doctor or appointment ID..."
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
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="appointment-summary">
        <span>Total Appointments: {appointments.length}</span>
        <span>
          Showing: {filteredAppointments.length}
        </span>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Appointment ID</th>
              <th>Doctor</th>
              <th>Clinic</th>
              <th>Date</th>
              <th>Time</th>
              <th>Fees</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredAppointments.length > 0 ? (
              filteredAppointments.map((appointment) => {
                const id =
                  appointment._id || appointment.id;

                const status =
                  appointment.status?.toLowerCase();

                const canCancel = [
                  "pending",
                  "confirmed",
                ].includes(status);

                return (
                  <tr key={id}>
                    <td>{String(id).slice(-8)}</td>

                    <td>
                      Dr.{" "}
                      {appointment.doctorId?.name ||
                        appointment.doctor?.name ||
                        "N/A"}
                    </td>

                    <td>
                      {appointment.clinicId?.name ||
                        appointment.clinic?.name ||
                        "N/A"}
                    </td>

                    <td>
                      {formatDate(
                        appointment.appointmentDate ||
                          appointment.date
                      )}
                    </td>

                    <td>
                      <span className="table-time">
                        <Clock size={14} />
                        {formatTime(
                          appointment.appointmentTime ||
                            appointment.time
                        )}
                      </span>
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
                      <div className="table-actions">
                        <Link
                          to={`/patient/appointments/${id}`}
                          className="action-btn action-view"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </Link>

                        {canCancel && (
                          <button
                            className="action-btn action-delete"
                            title="Cancel Appointment"
                            onClick={() =>
                              setSelectedAppointment(appointment)
                            }
                          >
                            <XCircle size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="8">
                  <div className="empty-table">
                    <CalendarDays size={30} />
                    <p>No appointments found.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        isOpen={Boolean(selectedAppointment)}
        onClose={() => setSelectedAppointment(null)}
        onConfirm={handleCancel}
        title="Cancel Appointment"
        message="Are you sure you want to cancel this appointment?"
        confirmText="Yes, Cancel"
        cancelText="Keep Appointment"
        type="danger"
        loading={cancelling}
      />
    </div>
  );
}

export default MyAppointments;
