
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Ticket,
  UserRound,
  Stethoscope,
  CalendarDays,
  Clock,
  RefreshCw,
  ArrowRight,
} from "lucide-react";

import { getMyToken } from "../../../services/tokenService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { useNotification } from "../../../context/NotificationContext";
import { formatDate, formatTime } from "../../../utils/formatDate";

function MyToken() {
  const { showNotification } = useNotification();

  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchToken();
  }, []);

  const fetchToken = async () => {
    try {
      setLoading(true);

      const response = await getMyToken();
      const data = response.data?.data || response.data;

      setToken(data?.token || data);
    } catch (error) {
      if (error.response?.status === 404) {
        setToken(null);
      } else {
        showNotification(
          error.response?.data?.message ||
            "Failed to load your token.",
          "error"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading your token..." />;
  }

  if (!token) {
    return (
      <div className="page-container">
        <div className="empty-schedule">
          <Ticket size={40} />
          <h3>No Token Found</h3>
          <p>
            You do not have a queue token yet. Book an appointment
            and contact the receptionist for token generation.
          </p>

          <Link
            to="/patient/appointments"
            className="btn-primary"
          >
            View Appointments
          </Link>
        </div>
      </div>
    );
  }

  const doctor =
    token.doctorId || token.doctor || {};

  const appointment =
    token.appointmentId || token.appointment || {};

  const tokenNumber =
    token.tokenNumber || token.number || token.queueNumber || "N/A";

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>My Queue Token</h1>
          <p>View your current clinic queue information.</p>
        </div>

        <button
          className="btn-secondary"
          onClick={fetchToken}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="patient-token-card">
        <div className="patient-token-heading">
          <Ticket size={28} />
          <h2>Your Token</h2>
        </div>

        <div className="patient-token-number">
          <span>Token Number</span>
          <strong>{tokenNumber}</strong>
        </div>

        <div className="patient-token-status">
          <span>Current Status</span>
          <StatusBadge status={token.status || "waiting"} />
        </div>

        <div className="patient-token-details">
          <div>
            <Stethoscope size={19} />
            <section>
              <span>Doctor</span>
              <strong>Dr. {doctor.name || "Not available"}</strong>
            </section>
          </div>

          <div>
            <CalendarDays size={19} />
            <section>
              <span>Appointment Date</span>
              <strong>
                {formatDate(
                  token.date ||
                    appointment.appointmentDate ||
                    appointment.date
                )}
              </strong>
            </section>
          </div>

          <div>
            <Clock size={19} />
            <section>
              <span>Appointment Time</span>
              <strong>
                {formatTime(
                  appointment.appointmentTime ||
                    appointment.time ||
                    token.time
                )}
              </strong>
            </section>
          </div>

          <div>
            <UserRound size={19} />
            <section>
              <span>Queue Position</span>
              <strong>
                {token.queuePosition ??
                  token.position ??
                  "Not available"}
              </strong>
            </section>
          </div>
        </div>

        <div className="patient-token-footer">
          <p>
            Please stay near the clinic waiting area and follow
            the receptionist's instructions.
          </p>

          <Link
            to="/patient/tokens/queue"
            className="btn-primary"
          >
            Track Live Queue
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default MyToken;
