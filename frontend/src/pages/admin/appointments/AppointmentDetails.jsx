
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  UserRound,
  Stethoscope,
  Building2,
  CreditCard,
  Hash,
} from "lucide-react";

import {
  getAppointmentById,
} from "../../../services/appointmentService";

import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { formatDate, formatTime } from "../../../utils/formatDate";

function AppointmentDetails() {
  const { id } = useParams();

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAppointmentById(id);
        const data = response.data?.data || response.data;

        setAppointment(data.appointment || data);
      } catch (err) {
        setError(
          err?.message || "Unable to load appointment details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAppointment();
  }, [id]);

  if (loading) {
    return <Loader message="Loading appointment details..." />;
  }

  if (error || !appointment) {
    return (
      <div className="page-container">
        <div className="alert alert-danger">
          {error || "Appointment not found."}
        </div>

        <Link
          to="/admin/appointments"
          className="btn btn-secondary"
        >
          <ArrowLeft size={16} />
          Back to Appointments
        </Link>
      </div>
    );
  }

  const patient =
    appointment.patientid ||
    appointment.patientId ||
    appointment.patient ||
    {};

  const doctor =
    appointment.doctorid ||
    appointment.doctorId ||
    appointment.doctor ||
    {};

  const clinic =
    appointment.clinicid ||
    appointment.clinicId ||
    appointment.clinic ||
    {};

  const appointmentDate = appointment.date;
  const appointmentTime = appointment.date;

  const appointmentId =
    appointment._id || appointment.id;

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Appointment Details</h1>
          <p>View complete appointment information.</p>
        </div>

        <Link
          to="/admin/appointments"
          className="btn btn-secondary"
        >
          <ArrowLeft size={16} />
          Back
        </Link>
      </div>

      <div className="appointment-details-card">

        <div className="appointment-details-header">
          <div>
            <h2>Appointment Information</h2>
            <p>
              Appointment ID: {appointmentId || "—"}
            </p>
          </div>

          <StatusBadge
            status={appointment.status || "pending"}
          />
        </div>

        <div className="appointment-details-grid">

          <div className="appointment-detail-item">
            <UserRound size={20} />
            <div>
              <span>Patient Name</span>
              <strong>{patient.name || appointment.patientName || "—"}</strong>
            </div>
          </div>

          <div className="appointment-detail-item">
            <Stethoscope size={20} />
            <div>
              <span>Doctor Name</span>
              <strong>{doctor.name || appointment.doctorName || "—"}</strong>
            </div>
          </div>

          <div className="appointment-detail-item">
            <Building2 size={20} />
            <div>
              <span>Clinic</span>
              <strong>{clinic.clinicname || clinic.name || appointment.clinicName || "—"}</strong>
            </div>
          </div>

          <div className="appointment-detail-item">
            <CalendarDays size={20} />
            <div>
              <span>Appointment Date</span>
              <strong>
                {appointmentDate
                  ? formatDate(appointmentDate)
                  : "—"}
              </strong>
            </div>
          </div>

          <div className="appointment-detail-item">
            <Clock size={20} />
            <div>
              <span>Appointment Time</span>
              <strong>
                {appointmentTime
                  ? formatTime(appointmentTime)
                  : "—"}
              </strong>
            </div>
          </div>

          <div className="appointment-detail-item">
            <CreditCard size={20} />
            <div>
              <span>Appointment Fees</span>
              <strong>
                ₹{Number(
                  appointment.fees || appointment.amount || 0
                ).toLocaleString("en-IN")}
              </strong>
            </div>
          </div>

          <div className="appointment-detail-item">
            <Hash size={20} />
            <div>
              <span>Reason for Visit</span>
              <strong>
                {appointment.reason || appointment.description || "—"}
              </strong>
            </div>
          </div>

          <div className="appointment-detail-item">
            <CalendarDays size={20} />
            <div>
              <span>Booked On</span>
              <strong>
                {(appointment.createdat || appointment.createdAt)
                  ? formatDate(appointment.createdat || appointment.createdAt)
                  : "—"}
              </strong>
            </div>
          </div>

        </div>

        {appointment.notes && (
          <div className="appointment-notes">
            <h3>Additional Notes</h3>
            <p>{appointment.notes}</p>
          </div>
        )}

      </div>

    </div>
  );
}

export default AppointmentDetails;
