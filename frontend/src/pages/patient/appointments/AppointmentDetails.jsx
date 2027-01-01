
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  UserRound,
  Stethoscope,
  MapPin,
  IndianRupee,
  FileText,
  Phone,
} from "lucide-react";

import { getAppointmentById } from "../../../services/appointmentService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { useNotification } from "../../../context/NotificationContext";
import {
  formatDate,
  formatTime,
  formatDateTime,
} from "../../../utils/formatDate";

function AppointmentDetails() {
  const { id } = useParams();
  const { showNotification } = useNotification();

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointment();
  }, [id]);

  const fetchAppointment = async () => {
    try {
      setLoading(true);

      const response = await getAppointmentById(id);
      const data = response.data?.data || response.data;

      setAppointment(data?.appointment || data);
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load appointment details.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading appointment details..." />;
  }

  if (!appointment) {
    return (
      <div className="page-container">
        <div className="empty-schedule">
          <CalendarDays size={35} />
          <h3>Appointment Not Found</h3>
          <p>Unable to find the requested appointment.</p>
          <Link
            to="/patient/appointments"
            className="btn-primary"
          >
            Back to Appointments
          </Link>
        </div>
      </div>
    );
  }

  const doctor =
    appointment.doctorId || appointment.doctor || {};

  const clinic =
    appointment.clinicId || appointment.clinic || {};

  const appointmentDate =
    appointment.appointmentDate || appointment.date;

  const appointmentTime =
    appointment.appointmentTime || appointment.time;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Appointment Details</h1>
          <p>View your appointment information.</p>
        </div>

        <Link
          to="/patient/appointments"
          className="btn-secondary"
        >
          <ArrowLeft size={17} />
          Back
        </Link>
      </div>

      <div className="appointment-details-card">
        <div className="appointment-details-header">
          <div>
            <h2>Appointment Information</h2>
            <p>
              Appointment ID:{" "}
              {appointment._id || appointment.id}
            </p>
          </div>

          <StatusBadge
            status={appointment.status || "pending"}
          />
        </div>

        <div className="appointment-details-grid">
          <div className="appointment-detail-item">
            <UserRound size={19} />
            <div>
              <span>Doctor Name</span>
              <strong>Dr. {doctor.name || "Not available"}</strong>
            </div>
          </div>

          <div className="appointment-detail-item">
            <Stethoscope size={19} />
            <div>
              <span>Specialization</span>
              <strong>
                {doctor.specialization || "Not available"}
              </strong>
            </div>
          </div>

          <div className="appointment-detail-item">
            <MapPin size={19} />
            <div>
              <span>Clinic</span>
              <strong>{clinic.name || "Not available"}</strong>
            </div>
          </div>

          <div className="appointment-detail-item">
            <Phone size={19} />
            <div>
              <span>Clinic Contact</span>
              <strong>
                {clinic.mobile || clinic.phone || "Not available"}
              </strong>
            </div>
          </div>

          <div className="appointment-detail-item">
            <CalendarDays size={19} />
            <div>
              <span>Appointment Date</span>
              <strong>{formatDate(appointmentDate)}</strong>
            </div>
          </div>

          <div className="appointment-detail-item">
            <Clock size={19} />
            <div>
              <span>Appointment Time</span>
              <strong>{formatTime(appointmentTime)}</strong>
            </div>
          </div>

          <div className="appointment-detail-item">
            <IndianRupee size={19} />
            <div>
              <span>Consultation Fees</span>
              <strong>
                ₹{Number(appointment.fees || 0).toFixed(2)}
              </strong>
            </div>
          </div>

          <div className="appointment-detail-item">
            <CalendarDays size={19} />
            <div>
              <span>Booked On</span>
              <strong>
                {appointment.createdAt
                  ? formatDateTime(appointment.createdAt)
                  : "Not available"}
              </strong>
            </div>
          </div>

          <div className="appointment-detail-item appointment-detail-full">
            <FileText size={19} />
            <div>
              <span>Reason for Appointment</span>
              <strong>
                {appointment.reason || "No reason provided"}
              </strong>
            </div>
          </div>

          {appointment.notes && (
            <div className="appointment-detail-item appointment-detail-full">
              <FileText size={19} />
              <div>
                <span>Doctor's Notes</span>
                <strong>{appointment.notes}</strong>
              </div>
            </div>
          )}
        </div>

        <div className="appointment-details-actions">
          <Link
            to="/patient/appointments"
            className="btn-secondary"
          >
            Back to My Appointments
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AppointmentDetails;
