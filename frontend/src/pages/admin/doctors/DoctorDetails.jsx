
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Stethoscope,
  GraduationCap,
  Building2,
  IndianRupee,
  CalendarCheck,
} from "lucide-react";

import { getDoctorById } from "../../../services/doctorService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";

function DoctorDetails() {
  const { id } = useParams();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDoctorById(id);

        const data = response.data?.data || response.data;

        setDoctor(data.doctor || data);
      } catch (err) {
        setError(err?.message || "Unable to load doctor details.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [id]);

  if (loading) {
    return <Loader message="Loading doctor details..." />;
  }

  if (error || !doctor) {
    return (
      <div className="page-container">
        <div className="alert alert-danger">
          {error || "Doctor not found."}
        </div>

        <Link to="/admin/doctors" className="btn btn-secondary">
          <ArrowLeft size={17} /> Back to Doctors
        </Link>
      </div>
    );
  }

  const isAvailable = doctor.isAvailable ?? doctor.isavalible;

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Doctor Details</h1>
          <p>Complete information about the doctor.</p>
        </div>

        <div className="header-actions">
          <Link to="/admin/doctors" className="btn btn-secondary">
            <ArrowLeft size={17} /> Back
          </Link>

          <Link
            to={`/admin/doctors/edit/${doctor._id || doctor.id}`}
            className="btn btn-primary"
          >
            Edit Doctor
          </Link>
        </div>
      </div>

      <div className="doctor-details-card">

        <div className="doctor-details-header">
          <div className="doctor-avatar">
            <UserRound size={38} />
          </div>

          <div>
            <h2>{doctor.name}</h2>
            <p>{doctor.specialization || "Specialization not specified"}</p>
            <StatusBadge
              status={isAvailable ? "available" : "unavailable"}
            />
          </div>
        </div>

        <div className="doctor-details-grid">

          <div className="doctor-detail-item">
            <Stethoscope size={20} />
            <div>
              <span>Specialization</span>
              <strong>{doctor.specialization || "—"}</strong>
            </div>
          </div>

          <div className="doctor-detail-item">
            <GraduationCap size={20} />
            <div>
              <span>Qualification</span>
              <strong>{doctor.qualification || "—"}</strong>
            </div>
          </div>

          <div className="doctor-detail-item">
            <Building2 size={20} />
            <div>
              <span>Clinic</span>
              <strong>
                {doctor.clinicId?.name ||
                  doctor.clinic?.name ||
                  "—"}
              </strong>
            </div>
          </div>

          <div className="doctor-detail-item">
            <IndianRupee size={20} />
            <div>
              <span>Consultation Fees</span>
              <strong>₹{doctor.fees ?? 0}</strong>
            </div>
          </div>

          <div className="doctor-detail-item">
            <CalendarCheck size={20} />
            <div>
              <span>Availability</span>
              <strong>{isAvailable ? "Available" : "Unavailable"}</strong>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

export default DoctorDetails;
