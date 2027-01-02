import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, Mail, Phone, UserRound, CalendarDays, Building2 } from "lucide-react";

import api from "../../../services/api";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";

function ReceptionistDetails() {
  const { id } = useParams();
  const location = useLocation();
  const listedReceptionist = location.state?.receptionist;
  const [receptionist, setReceptionist] = useState(listedReceptionist || null);
  const [loading, setLoading] = useState(!listedReceptionist);
  const [error, setError] = useState("");

  useEffect(() => {
    if (listedReceptionist) {
      setReceptionist(listedReceptionist);
      setLoading(false);
      return;
    }

    const fetchReceptionist = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get(`/receptionists/${id}`);
        const data = response.data?.data || response.data;
        setReceptionist(data.receptionist || data);
      } catch (err) {
        setError(err?.response?.data?.message || err?.message || "Unable to load receptionist details.");
      } finally {
        setLoading(false);
      }
    };

    fetchReceptionist();
  }, [id, listedReceptionist]);

  if (loading) return <Loader message="Loading receptionist details..." />;

  if (error || !receptionist) {
    return (
      <div className="page-container">
        <div className="alert alert-danger">{error || "Receptionist not found."}</div>
        <Link to="/admin/receptionists" className="btn btn-secondary">
          <ArrowLeft size={17} /> Back to Receptionists
        </Link>
      </div>
    );
  }

  const active = receptionist.isactive ?? receptionist.isActive;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Receptionist Details</h1>
          <p>Account information for the clinic receptionist.</p>
        </div>
        <div className="header-actions">
          <Link to="/admin/receptionists" className="btn btn-secondary">
            <ArrowLeft size={17} /> Back
          </Link>
          <Link to={`/admin/receptionists/edit/${receptionist._id || receptionist.id}`} className="btn btn-primary">
            Edit Receptionist
          </Link>
        </div>
      </div>

      <div className="doctor-details-card">
        <div className="doctor-details-header">
          <div className="doctor-avatar"><UserRound size={38} /></div>
          <div>
            <h2>{receptionist.name}</h2>
            <p>Clinic Receptionist</p>
            <StatusBadge status={active ? "active" : "inactive"} />
          </div>
        </div>

        <div className="doctor-details-grid">
          <div className="doctor-detail-item">
            <Mail size={20} />
            <div><span>Email</span><strong>{receptionist.email || "—"}</strong></div>
          </div>
          <div className="doctor-detail-item">
            <Phone size={20} />
            <div><span>Mobile</span><strong>{receptionist.mobile || "—"}</strong></div>
          </div>
          <div className="doctor-detail-item">
            <Building2 size={20} />
            <div><span>Clinic</span><strong>Single clinic</strong></div>
          </div>
          <div className="doctor-detail-item">
            <CalendarDays size={20} />
            <div><span>Account created</span><strong>{receptionist.createdat ? new Date(receptionist.createdat).toLocaleDateString() : "—"}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReceptionistDetails;
