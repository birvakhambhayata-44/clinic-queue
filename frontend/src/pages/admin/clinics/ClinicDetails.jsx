
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Edit,
  Building2,
  MapPin,
  Phone,
  Mail,
  FileText,
} from "lucide-react";

import { getClinicById } from "../../../services/clinicService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";

function ClinicDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchClinic = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getClinicById(id);
        const data = response.data?.data || response.data;

        setClinic(data.clinic || data);
      } catch (err) {
        setError(err?.message || "Unable to load clinic details.");
      } finally {
        setLoading(false);
      }
    };

    fetchClinic();
  }, [id]);

  if (loading) {
    return <Loader message="Loading clinic details..." />;
  }

  if (error || !clinic) {
    return (
      <div className="page-container">
        <div className="alert alert-danger">
          {error || "Clinic not found."}
        </div>

        <button
          className="btn btn-secondary"
          onClick={() => navigate("/admin/clinics")}
        >
          <ArrowLeft size={18} />
          Back to Clinics
        </button>
      </div>
    );
  }

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Clinic Details</h1>
          <p>View complete clinic information.</p>
        </div>

        <div className="header-actions">
          <button
            className="btn btn-secondary"
            onClick={() => navigate("/admin/clinics")}
          >
            <ArrowLeft size={18} />
            Back
          </button>

          <Link
            to={`/admin/clinics/edit/${clinic._id || clinic.id}`}
            className="btn btn-primary"
          >
            <Edit size={18} />
            Edit Clinic
          </Link>
        </div>
      </div>

      <div className="clinic-details-card">

        <div className="clinic-details-header">
          <div className="clinic-avatar">
            <Building2 size={32} />
          </div>

          <div>
            <h2>{clinic.name}</h2>
            <p>{clinic.city || "City not available"}</p>
          </div>

          <div className="clinic-status">
            <StatusBadge
              status={clinic.isActive === false ? "inactive" : "active"}
            />
          </div>
        </div>

        <div className="clinic-details-grid">

          <div className="clinic-detail-item">
            <span><Mail size={18} /> Email Address</span>
            <strong>{clinic.email || "Not available"}</strong>
          </div>

          <div className="clinic-detail-item">
            <span><Phone size={18} /> Contact Number</span>
            <strong>{clinic.mobile || clinic.phone || "Not available"}</strong>
          </div>

          <div className="clinic-detail-item">
            <span><MapPin size={18} /> City</span>
            <strong>{clinic.city || "Not available"}</strong>
          </div>

          <div className="clinic-detail-item">
            <span><MapPin size={18} /> State</span>
            <strong>{clinic.state || "Not available"}</strong>
          </div>

          <div className="clinic-detail-item">
            <span><MapPin size={18} /> Pincode</span>
            <strong>{clinic.pincode || "Not available"}</strong>
          </div>

          <div className="clinic-detail-item">
            <span><FileText size={18} /> Description</span>
            <strong>{clinic.description || "No description available"}</strong>
          </div>

          <div className="clinic-detail-item full-width">
            <span><MapPin size={18} /> Complete Address</span>
            <strong>{clinic.address || "Not available"}</strong>
          </div>

        </div>

      </div>
    </div>
  );
}

export default ClinicDetails;
