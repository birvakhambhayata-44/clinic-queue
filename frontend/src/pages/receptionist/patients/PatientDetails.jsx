
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  UserRound,
  ArrowLeft,
  Edit,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Droplet,
} from "lucide-react";

import { getPatientById } from "../../../services/patientService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { formatDate } from "../../../utils/formatDate";

function PatientDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPatient();
  }, [id]);

  const fetchPatient = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPatientById(id);
      const data = response.data?.data || response.data;

      setPatient(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load patient details."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading patient details..." />;
  }

  if (error || !patient) {
    return (
      <div className="page-container">
        <div className="alert-danger">
          {error || "Patient not found."}
        </div>

        <button
          className="btn-secondary"
          onClick={() => navigate("/receptionist/patients")}
        >
          <ArrowLeft size={18} />
          Back to Patients
        </button>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Patient Details</h1>
          <p>View complete patient information.</p>
        </div>

        <div className="header-actions">
          <button
            className="btn-secondary"
            onClick={() => navigate("/receptionist/patients")}
          >
            <ArrowLeft size={18} />
            Back
          </button>

          <Link
            to={`/receptionist/patients/edit/${id}`}
            className="btn-primary"
          >
            <Edit size={18} />
            Edit Patient
          </Link>
        </div>
      </div>

      <div className="patient-details-card">
        <div className="patient-details-header">
          <div className="patient-avatar">
            <UserRound size={36} />
          </div>

          <div>
            <h2>{patient.name || patient.patientName || "N/A"}</h2>
            <p>Patient ID: {patient._id || patient.id}</p>
            <StatusBadge status={patient.status || "active"} />
          </div>
        </div>

        <div className="patient-details-grid">
          <div className="patient-detail-item">
            <Mail size={19} />
            <div>
              <label>Email Address</label>
            <p>{patient.email || patient.userid?.email || "N/A"}</p>
            </div>
          </div>

          <div className="patient-detail-item">
            <Phone size={19} />
            <div>
              <label>Mobile Number</label>
              <p>{patient.mobile || "N/A"}</p>
            </div>
          </div>

          <div className="patient-detail-item">
            <UserRound size={19} />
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
              <p>{patient.bloodGroup || patient.bloodgroup || "N/A"}</p>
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
            <CalendarDays size={19} />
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
