
import { useEffect, useState } from "react";
import {
  Search,
  Ticket,
  RefreshCw,
} from "lucide-react";

import { getAllTokens } from "../../../services/tokenService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { formatDate, formatTime } from "../../../utils/formatDate";

function TokenList() {
  const [tokens, setTokens] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTokens = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllTokens();
      const data = response.data?.data || response.data || [];

      setTokens(
        Array.isArray(data) ? data : data.tokens || []
      );
    } catch (err) {
      setError(err?.message || "Unable to load tokens.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTokens();
  }, []);

  const filteredTokens = tokens.filter((token) => {
    const patientName =
      token.patientId?.name ||
      token.patient?.name ||
      token.patientName ||
      "";

    const doctorName =
      token.doctorId?.name ||
      token.doctor?.name ||
      token.doctorName ||
      "";

    const tokenNumber =
      token.tokenNumber?.toString() ||
      token.tokenNo?.toString() ||
      "";

    const searchText = search.toLowerCase();

    const matchesSearch =
      patientName.toLowerCase().includes(searchText) ||
      doctorName.toLowerCase().includes(searchText) ||
      tokenNumber.toLowerCase().includes(searchText);

    const matchesStatus =
      status === "all" ||
      token.status?.toLowerCase() === status;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return <Loader message="Loading patient tokens..." />;
  }

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Token Management</h1>
          <p>View all patient queue tokens.</p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={fetchTokens}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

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
          className="form-control"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="waiting">Waiting</option>
          <option value="called">Called</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="skipped">Skipped</option>
        </select>

      </div>

      <div className="token-summary">
        <Ticket size={19} />
        <span>
          Showing {filteredTokens.length} of {tokens.length} tokens
        </span>
      </div>

      <div className="table-container">
        <table className="data-table">

          <thead>
            <tr>
              <th>Token No.</th>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Clinic</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredTokens.length > 0 ? (
              filteredTokens.map((token) => {
                const id = token._id || token.id;

                const patientName =
                  token.patientId?.name ||
                  token.patient?.name ||
                  token.patientName ||
                  "—";

                const doctorName =
                  token.doctorId?.name ||
                  token.doctor?.name ||
                  token.doctorName ||
                  "—";

                const clinicName =
                  token.clinicId?.name ||
                  token.clinic?.name ||
                  token.clinicName ||
                  "—";

                const tokenDate = token.date || token.createdAt;

                return (
                  <tr key={id}>
                    <td>
                      <strong>
                        {token.tokenNumber || token.tokenNo || "—"}
                      </strong>
                    </td>

                    <td>{patientName}</td>
                    <td>{doctorName}</td>
                    <td>{clinicName}</td>

                    <td>
                      {tokenDate ? formatDate(tokenDate) : "—"}
                    </td>

                    <td>
                      {token.createdAt
                        ? formatTime(token.createdAt)
                        : "—"}
                    </td>

                    <td>
                      <StatusBadge status={token.status || "waiting"} />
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
