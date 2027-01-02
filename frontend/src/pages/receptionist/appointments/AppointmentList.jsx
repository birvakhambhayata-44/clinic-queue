
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Eye, Edit, XCircle, CalendarDays } from "lucide-react";

import {
  getAllAppointments,
  cancelAppointment,
} from "../../../services/appointmentService";

import Loader from "../../../components/Loader";
import ConfirmDialog from "../../../components/ConfirmDialog";
import StatusBadge from "../../../components/StatusBadge";
import SearchBar from "../../../components/SearchBar";
import { useNotification } from "../../../context/NotificationContext";
import { formatDate, formatTime } from "../../../utils/formatDate";

function AppointmentList() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cancelId, setCancelId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const { showNotification } = useNotification();

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);

      const response = await getAllAppointments();
      const data = response.data?.data || response.data || [];

      setAppointments(
        Array.isArray(data) ? data : data.appointments || []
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

  const filteredAppointments = appointments.filter((appointment) => {
    const patientName =
      appointment.patientid?.name ||
      appointment.patientId?.name ||
      appointment.patientName ||
      "";

    const doctorName =
      appointment.doctorid?.name ||
      appointment.doctorId?.name ||
      appointment.doctorName ||
      "";

    const appointmentId =
      appointment.appointmentNumber ||
      appointment._id ||
      "";

    const matchesSearch = [
      patientName,
      doctorName,
      appointmentId,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      appointment.status?.toLowerCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleCancel = async () => {
    try {
      setCancelling(true);

      await cancelAppointment(cancelId);

      showNotification(
        "Appointment cancelled successfully.",
        "success"
      );

      setCancelId(null);
      fetchAppointments();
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

  if (loading) {
    return <Loader message="Loading appointments..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Appointment Management</h1>
          <p>View and manage all patient appointments.</p>
        </div>

        <Link
          to="/receptionist/appointments/book"
          className="btn-primary"
        >
          <Plus size={18} />
          Book Appointment
        </Link>
      </div>

      <div className="appointment-summary">
        <div>
          <CalendarDays size={22} />
          <span>Total Appointments: {appointments.length}</span>
        </div>
      </div>

      <div className="table-container">
        <div className="table-header">
          <h3>Appointment List</h3>

          <div className="appointment-filter-row">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search appointments..."
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Appointment ID</th>
                <th>Patient</th>
                <th>Doctor</th>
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
                  const id = appointment._id || appointment.id;

                  return (
                    <tr key={id}>
                      <td>
                        {appointment.appointmentNumber ||
                          id?.slice(-6) ||
                          "N/A"}
                      </td>

                      <td>
                        {appointment.patientid?.name ||
                          appointment.patientId?.name ||
                          appointment.patientName ||
                          "N/A"}
                      </td>

                      <td>
                        {appointment.doctorid?.name ||
                          appointment.doctorId?.name ||
                          appointment.doctorName ||
                          "N/A"}
                      </td>

                      <td>{formatDate(appointment.date)}</td>

                      <td>{formatTime(appointment.date)}</td>

                      <td>₹{Number(appointment.fees || 0).toFixed(2)}</td>

                      <td>
                        <StatusBadge status={appointment.status || "pending"} />
                      </td>

                      <td>
                        <div className="table-actions">
                          <Link
                            to={`/receptionist/appointments/${id}`}
                            className="action-btn view-btn"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </Link>

                          {!['cancelled', 'completed'].includes((appointment.status || '').toLowerCase()) && (
                            <Link to={`/receptionist/appointments/edit/${id}`} className="action-btn edit-btn" title="Edit Appointment">
                              <Edit size={16} />
                            </Link>
                          )}

                          {!["cancelled", "completed"].includes(
                            appointment.status?.toLowerCase()
                          ) && (
                            <button
                              type="button"
                              className="action-btn delete-btn"
                              title="Cancel Appointment"
                              onClick={() => setCancelId(id)}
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
                  <td colSpan="8" className="empty-table">
                    No appointments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(cancelId)}
        onClose={() => setCancelId(null)}
        onConfirm={handleCancel}
        title="Cancel Appointment"
        message="Are you sure you want to cancel this appointment?"
        confirmText="Cancel Appointment"
        type="danger"
        loading={cancelling}
      />
    </div>
  );
}

export default AppointmentList;
