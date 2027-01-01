
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Ticket,
  CalendarDays,
  Clock,
  Stethoscope,
  FileText,
} from "lucide-react";

import { getTokenById } from "../../../services/tokenService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { formatDate, formatTime } from "../../../utils/formatDate";
import { useNotification } from "../../../context/NotificationContext";

function QueueDetails() {
  const { id } = useParams();
  const { showNotification } = useNotification();

  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTokenDetails();
  }, [id]);

  const fetchTokenDetails = async () => {
    try {
      setLoading(true);

      const response = await getTokenById(id);
      const data = response.data?.data || response.data;

      setToken(data?.token || data);
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load queue details.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading queue details..." />;
  }

  if (!token) {
    return (
      <div className="page-container">
        <h2>Queue record not found</h2>
        <Link to="/doctor/queue" className="btn-secondary">
          <ArrowLeft size={17} />
          Back to Queue
        </Link>
      </div>
    );
  }

  const patient = token.patientId || {};
  const appointment = token.appointmentId || {};
  const doctor = token.doctorId || {};

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Queue Details</h1>
          <p>View patient token and appointment information.</p>
        </div>

        <Link to="/doctor/queue" className="btn-secondary">
          <ArrowLeft size={17} />
          Back to Queue
        </Link>
      </div>

      <div className="queue-details-card">
        <div className="queue-details-header">
          <div className="queue-token-icon">
            <Ticket size={30} />
          </div>

          <div>
            <h2>
              Token #{token.tokenNumber || token.number || "N/A"}
            </h2>
            <p>Patient queue information</p>
          </div>

          <StatusBadge status={token.status || "waiting"} />
        </div>

        <div className="queue-details-grid">
          <div className="queue-detail-item">
            <UserRound size={20} />
            <div>
              <label>Patient Name</label>
              <p>{patient.name || token.patientName || "N/A"}</p>
            </div>
          </div>

          <div className="queue-detail-item">
            <FileText size={20} />
            <div>
              <label>Patient Email</label>
              <p>{patient.email || "N/A"}</p>
            </div>
          </div>

          <div className="queue-detail-item">
            <CalendarDays size={20} />
            <div>
              <label>Queue Date</label>
              <p>{formatDate(token.date || token.createdAt)}</p>
            </div>
          </div>

          <div className="queue-detail-item">
            <Clock size={20} />
            <div>
              <label>Appointment Time</label>
              <p>{token.time ? formatTime(token.time) : "N/A"}</p>
            </div>
          </div>

          <div className="queue-detail-item">
            <Stethoscope size={20} />
            <div>
              <label>Doctor</label>
              <p>{doctor.name || "Current Doctor"}</p>
            </div>
          </div>

          <div className="queue-detail-item">
            <FileText size={20} />
            <div>
              <label>Appointment ID</label>
              <p>
                {appointment._id ||
                  appointment.id ||
                  "N/A"}
              </p>
            </div>
          </div>

          <div className="queue-detail-item queue-detail-full">
            <FileText size={20} />
            <div>
              <label>Notes</label>
              <p>{token.notes || "No additional notes."}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default QueueDetails;
