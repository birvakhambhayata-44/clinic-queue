
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Stethoscope,
  GraduationCap,
  IndianRupee,
  MapPin,
  CalendarDays,
  Phone,
  Mail,
} from "lucide-react";

import { getDoctorById } from "../../../services/doctorService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { useNotification } from "../../../context/NotificationContext";

function DoctorDetails() {
  const { id } = useParams();
  const { showNotification } = useNotification();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDoctor();
  }, [id]);

  const fetchDoctor = async () => {
    try {
      setLoading(true);

      const response = await getDoctorById(id);
      const data = response.data?.data || response.data;

      setDoctor(data?.doctor || data);
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load doctor details.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading doctor details..." />;
  }

  if (!doctor) {
    return (
      <div className="page-container">
        <div className="empty-schedule">
          <Stethoscope size={35} />
          <h3>Doctor Not Found</h3>
          <p>The requested doctor information is unavailable.</p>
          <Link to="/patient/doctors" className="btn-primary">
            Back to Doctors
          </Link>
        </div>
      </div>
    );
  }

  const isAvailable =
    doctor.isAvailable ?? doctor.isavalible ?? true;

  const doctorId = doctor._id || doctor.id;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Doctor Details</h1>
          <p>View doctor profile and appointment information.</p>
        </div>

        <Link to="/patient/doctors" className="btn-secondary">
          <ArrowLeft size={17} />
          Back to Doctors
        </Link>
      </div>

      <div className="doctor-details-card">
        <div className="doctor-details-header">
          <div className="doctor-avatar">
            <UserRound size={38} />
          </div>

          <div>
            <h2>Dr. {doctor.name}</h2>
            <p>{doctor.specialization || "General Physician"}</p>
            <StatusBadge
              status={isAvailable ? "available" : "unavailable"}
            />
          </div>
        </div>

        <div className="doctor-details-grid">
          <div className="doctor-detail-item">
            <Stethoscope size={19} />
            <div>
              <span>Specialization</span>
              <strong>
                {doctor.specialization || "Not specified"}
              </strong>
            </div>
          </div>

          <div className="doctor-detail-item">
            <GraduationCap size={19} />
            <div>
              <span>Qualification</span>
              <strong>
                {doctor.qualification || "Not specified"}
              </strong>
            </div>
          </div>

          <div className="doctor-detail-item">
            <IndianRupee size={19} />
            <div>
              <span>Consultation Fees</span>
              <strong>
                ₹{Number(doctor.fees || 0).toFixed(2)}
              </strong>
            </div>
          </div>

          <div className="doctor-detail-item">
            <MapPin size={19} />
            <div>
              <span>Clinic</span>
              <strong>
                {doctor.clinicId?.name ||
                  doctor.clinicName ||
                  "Not assigned"}
              </strong>
            </div>
          </div>

          <div className="doctor-detail-item">
            <Phone size={19} />
            <div>
              <span>Mobile Number</span>
              <strong>
                {doctor.mobile || doctor.userId?.mobile || "Not available"}
              </strong>
            </div>
          </div>

          <div className="doctor-detail-item">
            <Mail size={19} />
            <div>
              <span>Email Address</span>
              <strong>
                {doctor.email || doctor.userId?.email || "Not available"}
              </strong>
            </div>
          </div>
        </div>

        <div className="doctor-details-actions">
          {isAvailable ? (
            <Link
              to={`/patient/appointments/book?doctorId=${doctorId}`}
              className="btn-primary"
            >
              <CalendarDays size={17} />
              Book Appointment
            </Link>
          ) : (
            <p className="unavailable-message">
              This doctor is currently unavailable for appointments.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default DoctorDetails;
