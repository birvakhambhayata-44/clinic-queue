
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  UserRound,
  Stethoscope,
  Building2,
  IndianRupee,
  FileText,
  Edit,
} from "lucide-react";

import { getAppointmentById } from "../../../services/appointmentService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { formatDate, formatTime, formatCurrency } from "../../../utils/formatDate";

function AppointmentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAppointment();
  }, [id]);

  const fetchAppointment = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAppointmentById(id);
      const data = response.data?.data || response.data;

      setAppointment(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load appointment details."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading appointment details..." />;
  }

  if (error || !appointment) {
    return (
      <div className="page-container">
        <div className="alert-danger">
          {error || "Appointment not found."}
        </div>

        <button
          className="btn-secondary"
          onClick={() => navigate("/receptionist/appointments")}
        >
          <ArrowLeft size={18} />
          Back to Appointments
        </button>
      </div>
    );
  }

  const patientName =
    appointment.patientId?.name ||
    appointment.patientName ||
    "N/A";

  const doctorName =
    appointment.doctorId?.name ||
    appointment.doctorName ||
    "N/A";

  const clinicName =
    appointment.clinicId?.name ||
    appointment.clinicName ||
    "N/A";

  const status = appointment.status || "pending";

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Appointment Details</h1>
          <p>View complete appointment information.</p>
        </div>

        <div className="header-actions">
          <button
            className="btn-secondary"
            onClick={() => navigate("/receptionist/appointments")}
          >
            <ArrowLeft size={18} />
            Back
          </button>

          {!["completed", "cancelled"].includes(
            status.toLowerCase()
          ) && (
            <Link
              to={`/receptionist/appointments/edit/${id}`}
              className="btn-primary"
            >
              <Edit size={18} />
              Edit Appointment
            </Link>
          )}
        </div>
      </div>

      <div className="appointment-details-card">
        <div className="appointment-details-header">
          <div>
            <h2>
              Appointment #
              {appointment.appointmentNumber ||
                id.slice(-6)}
            </h2>
            <p>
              Created:{" "}
              {appointment.createdAt
                ? formatDate(appointment.createdAt)
                : "N/A"}
            </p>
          </div>

          <StatusBadge status={status} />
        </div>

        <div className="appointment-details-grid">
          <div className="appointment-detail-item">
            <UserRound size={20} />
            <div>
              <label>Patient Name</label>
              <p>{patientName}</p>
            </div>
          </div>

          <div className="appointment-detail-item">
            <Stethoscope size={20} />
            <div>
              <label>Doctor Name</label>
              <p>{doctorName}</p>
            </div>
          </div>

          <div className="appointment-detail-item">
            <Building2 size={20} />
            <div>
              <label>Clinic</label>
              <p>{clinicName}</p>
            </div>
          </div>

          <div className="appointment-detail-item">
            <CalendarDays size={20} />
            <div>
              <label>Appointment Date</label>
              <p>
                {appointment.date
                  ? formatDate(appointment.date)
                  : "N/A"}
              </p>
            </div>
          </div>

          <div className="appointment-detail-item">
            <Clock size={20} />
            <div>
              <label>Appointment Time</label>
              <p>{formatTime(appointment.time)}</p>
            </div>
          </div>

          <div className="appointment-detail-item">
            <IndianRupee size={20} />
            <div>
              <label>Consultation Fees</label>
              <p>{formatCurrency(appointment.fees || 0)}</p>
            </div>
          </div>

          <div className="appointment-detail-item appointment-full-width">
            <FileText size={20} />
            <div>
              <label>Appointment Reason</label>
              <p>{appointment.reason || "No reason provided."}</p>
            </div>
          </div>

          {appointment.notes && (
            <div className="appointment-detail-item appointment-full-width">
              <FileText size={20} />
              <div>
                <label>Notes</label>
                <p>{appointment.notes}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AppointmentDetails;
