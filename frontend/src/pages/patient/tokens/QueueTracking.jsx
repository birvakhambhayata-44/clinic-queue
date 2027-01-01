
import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Ticket,
  Clock,
  RefreshCw,
  CheckCircle,
  UserRound,
  ArrowLeft,
} from "lucide-react";

import { getMyToken, getDoctorQueue } from "../../../services/tokenService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { useNotification } from "../../../context/NotificationContext";
import { formatTime } from "../../../utils/formatDate";

function QueueTracking() {
  const { showNotification } = useNotification();

  const [myToken, setMyToken] = useState(null);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchQueueData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const tokenResponse = await getMyToken();
      const tokenData =
        tokenResponse.data?.data || tokenResponse.data;

      const currentToken = tokenData?.token || tokenData;

      setMyToken(currentToken);

      if (!currentToken) {
        setQueue([]);
        return;
      }

      const doctorId =
        currentToken.doctorId?._id ||
        currentToken.doctorId ||
        currentToken.doctor?._id ||
        currentToken.doctor?.id;

      if (!doctorId) {
        setQueue([]);
        return;
      }

      const queueResponse = await getDoctorQueue(
        doctorId,
        currentToken.date
      );

      const queueData =
        queueResponse.data?.data || queueResponse.data;

      setQueue(
        Array.isArray(queueData)
          ? queueData
          : queueData?.queue || queueData?.tokens || []
      );
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Unable to load queue information.",
        "error"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showNotification]);

  useEffect(() => {
    fetchQueueData();

    const interval = setInterval(() => {
      fetchQueueData(true);
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchQueueData]);

  if (loading) {
    return <Loader message="Loading queue information..." />;
  }

  if (!myToken) {
    return (
      <div className="page-container">
        <div className="empty-schedule">
          <Ticket size={35} />
          <h3>No Active Token</h3>
          <p>You do not have an active queue token.</p>
          <Link
            to="/patient/tokens"
            className="btn-primary"
          >
            View My Token
          </Link>
        </div>
      </div>
    );
  }

  const tokenId = myToken._id || myToken.id;

  const myTokenNumber =
    myToken.tokenNumber ||
    myToken.number ||
    myToken.queueNumber;

  const currentToken = queue.find(
    (item) =>
      String(item._id || item.id) === String(tokenId)
  );

  const waitingPatients = queue.filter(
    (item) => item.status?.toLowerCase() === "waiting"
  );

  const completedPatients = queue.filter(
    (item) => item.status?.toLowerCase() === "completed"
  );

  const myPosition =
    currentToken?.queuePosition ??
    currentToken?.position ??
    myToken.queuePosition ??
    myToken.position;

  const doctor =
    myToken.doctorId?.name
      ? myToken.doctorId
      : myToken.doctor || {};

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Live Queue Tracking</h1>
          <p>Monitor your position in the clinic queue.</p>
        </div>

        <div className="header-actions">
          <Link
            to="/patient/tokens"
            className="btn-secondary"
          >
            <ArrowLeft size={17} />
            My Token
          </Link>

          <button
            className="btn-secondary"
            onClick={() => fetchQueueData(true)}
            disabled={refreshing}
          >
            <RefreshCw size={17} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      <div className="queue-tracking-stats">
        <div className="queue-tracking-stat">
          <Users size={24} />
          <div>
            <span>Waiting Patients</span>
            <strong>{waitingPatients.length}</strong>
          </div>
        </div>

        <div className="queue-tracking-stat">
          <CheckCircle size={24} />
          <div>
            <span>Completed Patients</span>
            <strong>{completedPatients.length}</strong>
          </div>
        </div>

        <div className="queue-tracking-stat">
          <Ticket size={24} />
          <div>
            <span>Your Token</span>
            <strong>{myTokenNumber || "N/A"}</strong>
          </div>
        </div>
      </div>

      <div className="queue-tracking-card">
        <h2>Your Queue Position</h2>

        <div className="queue-position-display">
          <strong>
            {myPosition ?? "N/A"}
          </strong>
          <span>Current Position</span>
        </div>

        <div className="queue-tracking-info">
          <p>
            <UserRound size={17} />
            Doctor: Dr. {doctor.name || "Not available"}
          </p>

          <p>
            <Clock size={17} />
            Appointment Time:{" "}
            {formatTime(
              myToken.appointmentId?.appointmentTime ||
              myToken.appointmentTime ||
              myToken.time
            )}
          </p>

          <p>
            Status:{" "}
            <StatusBadge status={myToken.status || "waiting"} />
          </p>
        </div>

        <p className="queue-refresh-note">
          <RefreshCw size={14} />
          Queue information refreshes automatically every 15 seconds.
        </p>
      </div>

      <div className="table-container">
        <h2 className="queue-table-heading">Today's Queue</h2>

        <table className="data-table">
          <thead>
            <tr>
              <th>Token Number</th>
              <th>Queue Position</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {queue.length > 0 ? (
              queue.map((item) => (
                <tr key={item._id || item.id}>
                  <td>
                    {item.tokenNumber ||
                      item.number ||
                      item.queueNumber ||
                      "N/A"}
                  </td>

                  <td>
                    {item.queuePosition ??
                      item.position ??
                      "N/A"}
                  </td>

                  <td>
                    <StatusBadge status={item.status || "waiting"} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3">
                  <div className="empty-table">
                    No queue information available.
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default QueueTracking;
