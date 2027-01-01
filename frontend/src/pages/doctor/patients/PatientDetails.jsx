
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  MapPin,
  Droplet,
  VenusAndMars,
  FileText,
} from "lucide-react";

import { getPatientById } from "../../../services/patientService";
import Loader from "../../../components/Loader";
import { formatDate } from "../../../utils/formatDate";
import { useNotification } from "../../../context/NotificationContext";

function PatientDetails() {
  const { id } = useParams();
  const { showNotification } = useNotification();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatient();
  }, [id]);

  const fetchPatient = async () => {
    try {
      setLoading(true);

      const response = await getPatientById(id);
      const data = response.data?.data || response.data;

      setPatient(data?.patient || data);
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load patient details.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading patient details..." />;
  }

  if (!patient) {
    return (
      <div className="page-container">
        <h2>Patient not found</h2>
        <Link to="/doctor/queue" className="btn-secondary">
          <ArrowLeft size={17} />
          Back to Queue
        </Link>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Patient Details</h1>
          <p>View patient information and medical details.</p>
        </div>

        <Link to="/doctor/queue" className="btn-secondary">
          <ArrowLeft size={17} />
          Back to Queue
        </Link>
      </div>

      <div className="patient-details-card">
        <div className="patient-details-header">
          <div className="patient-avatar">
            <UserRound size={32} />
          </div>

          <div>
            <h2>{patient.name || "Patient"}</h2>
            <p>Patient ID: {patient._id || patient.id || "N/A"}</p>
          </div>
        </div>

        <h3 className="patient-section-heading">
          Personal Information
        </h3>

        <div className="patient-details-grid">
          <div className="patient-detail-item">
            <Mail size={19} />
            <div>
              <label>Email Address</label>
              <p>{patient.email || "N/A"}</p>
            </div>
          </div>

          <div className="patient-detail-item">
            <Phone size={19} />
            <div>
              <label>Mobile Number</label>
              <p>{patient.mobile || patient.phone || "N/A"}</p>
            </div>
          </div>

          <div className="patient-detail-item">
            <VenusAndMars size={19} />
            <div>
              <label>Gender</label>
              <p>{patient.gender || "N/A"}</p>
            </div>
          </div>

          <div className="patient-detail-item">
            <CalendarDays size={19} />
            <div>
              <label>Age</label>
              <p>{patient.age ?? "N/A"}</p>
            </div>
          </div>

          <div className="patient-detail-item">
            <Droplet size={19} />
            <div>
              <label>Blood Group</label>
              <p>{patient.bloodGroup || "N/A"}</p>
            </div>
          </div>

          <div className="patient-detail-item">
            <CalendarDays size={19} />
            <div>
              <label>Date of Birth</label>
              <p>
                {patient.dateOfBirth
                  ? formatDate(patient.dateOfBirth)
                  : "N/A"}
              </p>
            </div>
          </div>

          <div className="patient-detail-item patient-full-width">
            <MapPin size={19} />
            <div>
              <label>Address</label>
              <p>{patient.address || "N/A"}</p>
            </div>
          </div>

          <div className="patient-detail-item">
            <FileText size={19} />
            <div>
              <label>Registration Date</label>
              <p>
                {patient.createdAt
                  ? formatDate(patient.createdAt)
                  : "N/A"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PatientDetails;
