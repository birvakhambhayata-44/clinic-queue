
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  PhoneCall,
  UserRound,
  Ticket,
  Clock,
  RefreshCw,
  CheckCircle,
  SkipForward,
} from "lucide-react";

import api from "../../../services/api";
import {
  getDoctorQueue,
  callNextPatient,
  updateTokenStatus,
} from "../../../services/tokenService";

import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { getTodayDate, formatTime } from "../../../utils/formatDate";
import { useNotification } from "../../../context/NotificationContext";

function CallNextPatient() {
  const { showNotification } = useNotification();

  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [date] = useState(getTodayDate());

  const fetchQueue = async () => {
    try {
      setLoading(true);

      const response = await getDoctorQueue("", date);
      const data = response.data?.data || response.data;

      setQueue(
        Array.isArray(data) ? data : data?.tokens || []
      );
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load patient queue.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const waitingPatients = queue
    .filter((token) => token.status === "waiting")
    .sort(
      (a, b) =>
        (a.queuePosition || a.tokenNumber || 0) -
        (b.queuePosition || b.tokenNumber || 0)
    );

  const currentPatient = queue.find(
    (token) => token.status === "called" ||
      token.status === "in-progress"
  );

  const handleCallNext = async () => {
    if (currentPatient) {
      showNotification(
        "Complete or update the current patient before calling another.",
        "error"
      );
      return;
    }

    if (waitingPatients.length === 0) {
      showNotification("No waiting patients in the queue.", "error");
      return;
    }

    try {
      setActionLoading(true);

      const nextToken = waitingPatients[0];

      await callNextPatient(nextToken._id || nextToken.id);

      showNotification("Next patient called successfully.", "success");

      await fetchQueue();
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Unable to call the next patient.",
        "error"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusUpdate = async (tokenId, status) => {
    try {
      setActionLoading(true);

      await updateTokenStatus(tokenId, status);

      showNotification(
        `Patient status updated to ${status}.`,
        "success"
      );

      await fetchQueue();
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to update patient status.",
        "error"
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading patient queue..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Call Next Patient</h1>
          <p>Manage your patient consultation queue.</p>
        </div>

        <button
          className="btn-secondary"
          onClick={fetchQueue}
          disabled={actionLoading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="call-next-card">
        <div className="call-next-icon">
          <PhoneCall size={30} />
        </div>

        <h2>Ready for Next Patient?</h2>

        <p>
          {waitingPatients.length} patient(s) are waiting
          for consultation.
        </p>

        <button
          className="btn-primary call-next-button"
          onClick={handleCallNext}
          disabled={actionLoading || waitingPatients.length === 0 || !!currentPatient}
        >
          <PhoneCall size={18} />
          {actionLoading ? "Processing..." : "Call Next Patient"}
        </button>
      </div>

      {currentPatient && (
        <div className="current-patient-card">
          <div className="current-patient-header">
            <h3>Current Patient</h3>
            <StatusBadge status={currentPatient.status} />
          </div>

          <div className="current-patient-info">
            <div>
              <UserRound size={20} />
              <span>
                {currentPatient.patientId?.name ||
                  currentPatient.patientName ||
                  "Patient"}
              </span>
            </div>

            <div>
              <Ticket size={20} />
              <span>
                Token #{currentPatient.tokenNumber || "N/A"}
              </span>
            </div>

            <div>
              <Clock size={20} />
              <span>
                {currentPatient.time
                  ? formatTime(currentPatient.time)
                  : "N/A"}
              </span>
            </div>
          </div>

          <div className="current-patient-actions">
            {currentPatient.status === "called" && (
              <button
                className="btn-primary"
                disabled={actionLoading}
                onClick={() =>
                  handleStatusUpdate(
                    currentPatient._id || currentPatient.id,
                    "in-progress"
                  )
                }
              >
                <PhoneCall size={17} />
                Start Consultation
              </button>
            )}

            {currentPatient.status === "in-progress" && (
              <button
                className="btn-success"
                disabled={actionLoading}
                onClick={() =>
                  handleStatusUpdate(
                    currentPatient._id || currentPatient.id,
                    "completed"
                  )
                }
              >
                <CheckCircle size={17} />
                Complete Consultation
              </button>
            )}

            <Link
              to={`/doctor/queue/${currentPatient._id || currentPatient.id}`}
              className="btn-secondary"
            >
              View Details
            </Link>
          </div>
        </div>
      )}

      <div className="call-queue-list">
        <h3>Waiting Patients</h3>

        {waitingPatients.length > 0 ? (
          waitingPatients.map((token, index) => (
            <div
              className="call-queue-item"
              key={token._id || token.id}
            >
              <div className="call-queue-position">
                {index + 1}
              </div>

              <div className="call-queue-patient">
                <strong>
                  {token.patientId?.name ||
                    token.patientName ||
                    "Patient"}
                </strong>
                <span>
                  Token #{token.tokenNumber || "N/A"}
                </span>
              </div>

              <div className="call-queue-time">
                <Clock size={16} />
                {token.time ? formatTime(token.time) : "N/A"}
              </div>

              <StatusBadge status={token.status} />
            </div>
          ))
        ) : (
          <div className="empty-schedule">
            <CheckCircle size={30} />
            <h3>No Waiting Patients</h3>
            <p>There are no patients waiting in your queue.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default CallNextPatient;
