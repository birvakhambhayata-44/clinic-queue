
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  Droplets,
  MapPin,
  User,
} from "lucide-react";

import { getPatientById } from "../../../services/patientService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { formatDate } from "../../../utils/formatDate";

function PatientDetails() {
  const { id } = useParams();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getPatientById(id);
        const data = response.data?.data || response.data;

        setPatient(data.patient || data);
      } catch (err) {
        setError(
          err?.message || "Unable to load patient details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [id]);

  if (loading) {
    return <Loader message="Loading patient details..." />;
  }

  if (error || !patient) {
    return (
      <div className="page-container">
        <div className="alert alert-danger">
          {error || "Patient not found."}
        </div>

        <Link to="/admin/patients" className="btn btn-secondary">
          <ArrowLeft size={16} />
          Back to Patients
        </Link>
      </div>
    );
  }

  const patientName = patient.name || "Patient";

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Patient Details</h1>
          <p>View complete patient information.</p>
        </div>

        <Link
          to="/admin/patients"
          className="btn btn-secondary"
        >
          <ArrowLeft size={16} />
          Back
        </Link>
      </div>

      <div className="patient-details-card">

        <div className="patient-details-header">
          <div className="patient-avatar">
            <UserRound size={35} />
          </div>

          <div>
            <h2>{patientName}</h2>
            <p>Patient ID: {patient._id || patient.id || "—"}</p>
          </div>

          <StatusBadge
            status={
              patient.isActive === false
                ? "inactive"
                : "active"
            }
          />
        </div>

        <div className="patient-details-grid">

          <div className="patient-detail-item">
            <Mail size={19} />
            <div>
              <span>Email Address</span>
              <strong>{patient.email || "—"}</strong>
            </div>
          </div>

          <div className="patient-detail-item">
            <Phone size={19} />
            <div>
              <span>Mobile Number</span>
              <strong>{patient.mobile || "—"}</strong>
            </div>
          </div>

          <div className="patient-detail-item">
            <User size={19} />
            <div>
              <span>Gender</span>
              <strong>{patient.gender || "—"}</strong>
            </div>
          </div>

          <div className="patient-detail-item">
            <CalendarDays size={19} />
            <div>
              <span>Age</span>
              <strong>{patient.age ?? "—"}</strong>
            </div>
          </div>

          <div className="patient-detail-item">
            <Droplets size={19} />
            <div>
              <span>Blood Group</span>
              <strong>{patient.bloodGroup || "—"}</strong>
            </div>
          </div>

          <div className="patient-detail-item">
            <MapPin size={19} />
            <div>
              <span>Address</span>
              <strong>{patient.address || "—"}</strong>
            </div>
          </div>

          <div className="patient-detail-item">
            <CalendarDays size={19} />
            <div>
              <span>Date of Birth</span>
              <strong>
                {patient.dateOfBirth
                  ? formatDate(patient.dateOfBirth)
                  : "—"}
              </strong>
            </div>
          </div>

          <div className="patient-detail-item">
            <CalendarDays size={19} />
            <div>
              <span>Registered On</span>
              <strong>
                {patient.createdAt
                  ? formatDate(patient.createdAt)
                  : "—"}
              </strong>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

export default PatientDetails;
