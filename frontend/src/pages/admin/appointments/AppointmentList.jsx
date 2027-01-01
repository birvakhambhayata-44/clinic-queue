
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Eye,
  Search,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

import { getAllAppointments } from "../../../services/appointmentService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { formatDate, formatTime } from "../../../utils/formatDate";

function AppointmentList() {
  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllAppointments();
      const data = response.data?.data || response.data || [];

      setAppointments(
        Array.isArray(data)
          ? data
          : data.appointments || []
      );
    } catch (err) {
      setError(
        err?.message || "Unable to load appointments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const filteredAppointments = appointments.filter((appointment) => {
    const patientName =
      appointment.patientId?.name ||
      appointment.patient?.name ||
      appointment.patientName ||
      "";

    const doctorName =
      appointment.doctorId?.name ||
      appointment.doctor?.name ||
      appointment.doctorName ||
      "";

    const appointmentId =
      appointment._id || appointment.id || "";

    const searchText = search.toLowerCase();

    const matchesSearch =
      patientName.toLowerCase().includes(searchText) ||
      doctorName.toLowerCase().includes(searchText) ||
      appointmentId.toString().toLowerCase().includes(searchText);

    const matchesStatus =
      status === "all" ||
      appointment.status?.toLowerCase() === status;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return <Loader message="Loading appointments..." />;
  }

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Appointment Management</h1>
          <p>View and manage all clinic appointments.</p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={fetchAppointments}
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

      <div className="appointment-filter-row">

        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search patient, doctor or appointment ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="form-control"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>

      </div>

      <div className="appointment-summary">
        <CalendarDays size={19} />
        <span>
          Showing {filteredAppointments.length} of{" "}
          {appointments.length} appointments
        </span>
      </div>

      <div className="table-container">
        <table className="data-table">

          <thead>
            <tr>
              <th>Appointment ID</th>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Clinic</th>
              <th>Date</th>
              <th>Time</th>
              <th>Fees</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredAppointments.length > 0 ? (
              filteredAppointments.map((appointment) => {
                const id = appointment._id || appointment.id;

                const patientName =
                  appointment.patientId?.name ||
                  appointment.patient?.name ||
                  appointment.patientName ||
                  "—";

                const doctorName =
                  appointment.doctorId?.name ||
                  appointment.doctor?.name ||
                  appointment.doctorName ||
                  "—";

                const clinicName =
                  appointment.clinicId?.name ||
                  appointment.clinic?.name ||
                  appointment.clinicName ||
                  "—";

                return (
                  <tr key={id}>
                    <td>{id?.toString().slice(-8) || "—"}</td>
                    <td>{patientName}</td>
                    <td>{doctorName}</td>
                    <td>{clinicName}</td>

                    <td>
                      {appointment.appointmentDate
                        ? formatDate(appointment.appointmentDate)
                        : appointment.date
                          ? formatDate(appointment.date)
                          : "—"}
                    </td>

                    <td>
                      {appointment.appointmentTime
                        ? formatTime(appointment.appointmentTime)
                        : appointment.time
                          ? formatTime(appointment.time)
                          : "—"}
                    </td>

                    <td>
                      ₹{Number(appointment.fees || appointment.amount || 0).toLocaleString("en-IN")}
                    </td>

                    <td>
                      <StatusBadge
                        status={appointment.status || "pending"}
                      />
                    </td>

                    <td>
                      <div className="table-actions">
                        <Link
                          to={`/admin/appointments/${id}`}
                          className="action-btn view-btn"
                          title="View Appointment"
                        >
                          <Eye size={17} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="9" className="empty-table">
                  No appointments found.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

    </div>
  );
}

export default AppointmentList;
