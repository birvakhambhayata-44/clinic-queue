
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, RefreshCw, Ticket } from "lucide-react";

import {
  getAllTokens,
  updateTokenStatus,
} from "../../../services/tokenService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { useNotification } from "../../../context/NotificationContext";

function TokenList() {
  const { showNotification } = useNotification();

  const [tokens, setTokens] = useState([]);
  const [filteredTokens, setFilteredTokens] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchTokens();
  }, []);

  useEffect(() => {
    filterTokens();
  }, [tokens, search, statusFilter]);

  const fetchTokens = async () => {
    try {
      setLoading(true);

      const response = await getAllTokens();
      const data = response.data?.data || response.data;

      const tokenData = Array.isArray(data)
        ? data
        : data?.tokens || [];

      setTokens(tokenData);
    } catch (error) {
      showNotification(
        error.response?.data?.message || "Failed to load tokens.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const filterTokens = () => {
    let result = [...tokens];

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((token) => {
        const patientName =
          token.patientId?.name ||
          token.patientName ||
          "";

        const doctorName =
          token.doctorId?.name ||
          token.doctorName ||
          "";

        const tokenNumber = String(
          token.tokenNumber || token.number || ""
        );

        return (
          patientName.toLowerCase().includes(query) ||
          doctorName.toLowerCase().includes(query) ||
          tokenNumber.toLowerCase().includes(query)
        );
      });
    }

    if (statusFilter !== "all") {
      result = result.filter(
        (token) =>
          (token.status || "").toLowerCase() === statusFilter
      );
    }

    setFilteredTokens(result);
  };

  const handleStatusChange = async (tokenId, status) => {
    try {
      setUpdatingId(tokenId);

      await updateTokenStatus(tokenId, status);

      setTokens((prev) =>
        prev.map((token) =>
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

  if (loading) {
    return <Loader message="Loading tokens..." />;
  }

  const getTokenId = (token) => token._id || token.id;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Token Management</h1>
          <p>View and manage patient queue tokens.</p>
        </div>

        <Link
          to="/receptionist/tokens/generate"
          className="btn-primary"
        >
          <Plus size={18} />
          Generate Token
        </Link>
      </div>

      <div className="token-summary">
        <div className="token-summary-card">
          <Ticket size={22} />
          <div>
            <h3>{tokens.length}</h3>
            <p>Total Tokens</p>
          </div>
        </div>

        <div className="token-summary-card">
          <h3>
            {tokens.filter(
              (token) => token.status === "waiting"
            ).length}
          </h3>
          <p>Waiting</p>
        </div>

        <div className="token-summary-card">
          <h3>
            {tokens.filter(
              (token) => token.status === "called"
            ).length}
          </h3>
          <p>Called</p>
        </div>

        <div className="token-summary-card">
          <h3>
            {tokens.filter(
              (token) => token.status === "completed"
            ).length}
          </h3>
          <p>Completed</p>
        </div>
      </div>

      <div className="token-filter-row">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search token, patient or doctor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="waiting">Waiting</option>
          <option value="called">Called</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="skipped">Skipped</option>
        </select>

        <button
          className="btn-secondary"
          onClick={fetchTokens}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Token No.</th>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
              <th>Update Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredTokens.length > 0 ? (
              filteredTokens.map((token) => {
                const tokenId = getTokenId(token);

                return (
                  <tr key={tokenId}>
                    <td>
                      <strong>
                        {token.tokenNumber || token.number || "N/A"}
                      </strong>
                    </td>

                    <td>
                      {token.patientId?.name ||
                        token.patientName ||
                        "N/A"}
                    </td>

                    <td>
                      {token.doctorId?.name ||
                        token.doctorName ||
                        "N/A"}
                    </td>

                    <td>
                      {token.date
                        ? new Date(token.date).toLocaleDateString()
                        : "N/A"}
                    </td>

                    <td>{token.time || "N/A"}</td>

                    <td>
                      <StatusBadge status={token.status || "waiting"} />
                    </td>

                    <td>
                      <select
                        value={token.status || "waiting"}
                        disabled={updatingId === tokenId}
                        onChange={(e) =>
                          handleStatusChange(tokenId, e.target.value)
                        }
                      >
                        <option value="waiting">Waiting</option>
                        <option value="called">Called</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="skipped">Skipped</option>
                      </select>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="7" className="empty-table">
                  No tokens found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TokenList;
