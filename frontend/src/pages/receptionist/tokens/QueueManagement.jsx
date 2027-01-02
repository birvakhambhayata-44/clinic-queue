
import { useEffect, useState } from "react";
import {
  RefreshCw,
  Users,
  Clock,
  Ticket,
  Search,
} from "lucide-react";

import {
  getDoctorQueue,
  updateTokenStatus,
} from "../../../services/tokenService";
import { getAllDoctors } from "../../../services/doctorService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { getTodayDate } from "../../../utils/formatDate";
import { useNotification } from "../../../context/NotificationContext";

function QueueManagement() {
  const { showNotification } = useNotification();

  const [queue, setQueue] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(getTodayDate());
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    fetchQueue();
  }, [doctorId, date]);

  const fetchDoctors = async () => {
    try {
      const response = await getAllDoctors();
      const data = response.data?.data || response.data;

      setDoctors(
        Array.isArray(data) ? data : data?.doctors || []
      );
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load doctors.",
        "error"
      );
    }
  };

  const fetchQueue = async () => {
    try {
      setLoading(true);

      const response = await getDoctorQueue(doctorId, date);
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
      setQueue([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (tokenId, status) => {
    try {
      setUpdatingId(tokenId);

      await updateTokenStatus(tokenId, status);

      setQueue((previous) =>
        previous.map((token) =>
          (token._id || token.id) === tokenId
            ? { ...token, status }
            : token
        )
      );

      showNotification("Token status updated successfully.");
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to update token status.",
        "error"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredQueue = queue.filter((token) => {
    const patientName =
      token.appointmentid?.patientid?.name ||
      token.patientId?.name ||
      token.patientName ||
      "";

    const tokenNumber = String(
      token.tokenNo || token.tokenNumber || token.number || ""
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

  const calledCount = queue.filter(
    (token) => token.status === "called"
  ).length;

  const completedCount = queue.filter(
    (token) => token.status === "completed"
  ).length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Queue Management</h1>
          <p>Monitor and manage the patient waiting queue.</p>
        </div>

        <button
          className="btn-secondary"
          onClick={fetchQueue}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh Queue
        </button>
      </div>

      <div className="queue-summary-grid">
        <div className="queue-summary-card">
          <Ticket size={23} />
          <div>
            <h3>{queue.length}</h3>
            <p>Total Tokens</p>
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
            <h3>{calledCount}</h3>
            <p>Called</p>
          </div>
        </div>

        <div className="queue-summary-card">
          <Ticket size={23} />
          <div>
            <h3>{completedCount}</h3>
            <p>Completed</p>
          </div>
        </div>
      </div>

      <div className="queue-filter-row">
        <div className="form-group">
          <label>Select Doctor</label>
          <select
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
          >
            <option value="">All Doctors</option>

            {doctors.map((doctor) => (
              <option
                key={doctor._id || doctor.id}
                value={doctor._id || doctor.id}
              >
                {doctor.name}
              </option>
            ))}
          </select>
        </div>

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
                <th>Token Number</th>
                <th>Patient Name</th>
                <th>Doctor</th>
                <th>Appointment Time</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredQueue.length > 0 ? (
                filteredQueue.map((token, index) => {
                  const tokenId = token._id || token.id;

                  return (
                    <tr key={tokenId}>
                      <td>{index + 1}</td>

                      <td>
                        <strong>
                          {token.tokenNo ||
                            token.tokenNumber ||
                            token.number ||
                            "N/A"}
                        </strong>
                      </td>

                      <td>
                        {token.appointmentid?.patientid?.name ||
                          token.patientId?.name ||
                          token.patientName ||
                          "N/A"}
                      </td>

                      <td>
                        {token.doctorid?.name ||
                          token.doctorId?.name ||
                          token.doctorName ||
                          "N/A"}
                      </td>

                      <td>{token.date ? new Date(token.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "N/A"}</td>

                      <td>
                        <StatusBadge
                          status={token.status || "waiting"}
                        />
                      </td>

                      <td>
                        <select
                          value={token.status || "waiting"}
                          disabled={updatingId === tokenId}
                          onChange={(e) =>
                            handleStatusChange(
                              tokenId,
                              e.target.value
                            )
                          }
                        >
                          <option value="waiting">Waiting</option>
                          <option value="called">Called</option>
                          <option value="completed">
                            Completed
                          </option>
                          <option value="skipped">Skipped</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="empty-table">
                    No patients found in the queue.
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

export default QueueManagement;
