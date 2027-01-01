
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Clock,
  CheckCircle,
  Search,
  RefreshCw,
  Ticket,
} from "lucide-react";

import { getDoctorQueue } from "../../../services/tokenService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { getTodayDate, formatTime } from "../../../utils/formatDate";
import { useNotification } from "../../../context/NotificationContext";

function MyQueue() {
  const { showNotification } = useNotification();

  const [queue, setQueue] = useState([]);
  const [search, setSearch] = useState("");
  const [date, setDate] = useState(getTodayDate());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQueue();
  }, [date]);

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
          "Failed to load your patient queue.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredQueue = queue.filter((token) => {
    const patientName =
      token.patientId?.name ||
      token.patientName ||
      "";

    const tokenNumber = String(
      token.tokenNumber || token.number || ""
    );

    const query = search.toLowerCase();

    return (
      patientName.toLowerCase().includes(query) ||
      tokenNumber.toLowerCase().includes(query)
    );
  });

  const waitingCount = queue.filter(
    (token) => token.status === "waiting"
  ).length;

  const inProgressCount = queue.filter(
    (token) => token.status === "in-progress"
  ).length;

  const completedCount = queue.filter(
    (token) => token.status === "completed"
  ).length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>My Patient Queue</h1>
          <p>View and manage your daily patient queue.</p>
        </div>

        <button
          className="btn-secondary"
          onClick={fetchQueue}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="queue-summary-grid">
        <div className="queue-summary-card">
          <Ticket size={23} />
          <div>
            <h3>{queue.length}</h3>
            <p>Total Patients</p>
          </div>
        </div>

        <div className="queue-summary-card">
          <Clock size={23} />
          <div>
            <h3>{waitingCount}</h3>
            <p>Waiting</p>
          </div>
        </div>

        <div className="queue-summary-card">
          <Users size={23} />
          <div>
            <h3>{inProgressCount}</h3>
            <p>In Progress</p>
          </div>
        </div>

        <div className="queue-summary-card">
          <CheckCircle size={23} />
          <div>
            <h3>{completedCount}</h3>
            <p>Completed</p>
          </div>
        </div>
      </div>

      <div className="queue-filter-row">
        <div className="form-group">
          <label>Select Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="form-group queue-search">
          <label>Search Patient or Token</label>
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search queue..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <Loader message="Loading patient queue..." />
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Position</th>
                <th>Token No.</th>
                <th>Patient Name</th>
                <th>Appointment Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredQueue.length > 0 ? (
                filteredQueue.map((token, index) => (
                  <tr key={token._id || token.id}>
                    <td>{index + 1}</td>

                    <td>
                      <strong>
                        {token.tokenNumber ||
                          token.number ||
                          "N/A"}
                      </strong>
                    </td>

                    <td>
                      {token.patientId?.name ||
                        token.patientName ||
                        "N/A"}
                    </td>

                    <td>
                      {token.time
                        ? formatTime(token.time)
                        : "N/A"}
                    </td>

                    <td>
                      <StatusBadge
                        status={token.status || "waiting"}
                      />
                    </td>

                    <td>
                      <Link
                        to={`/doctor/queue/${token._id || token.id}`}
                        className="btn-sm btn-view"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-table">
                    No patients found in your queue.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default MyQueue;
