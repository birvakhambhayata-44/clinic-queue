
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  Search,
  UserRound,
} from "lucide-react";

import api from "../../../services/api";
import Loader from "../../../components/Loader";
import ConfirmDialog from "../../../components/ConfirmDialog";
import StatusBadge from "../../../components/StatusBadge";

function ReceptionistList() {
  const [receptionists, setReceptionists] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReceptionist, setSelectedReceptionist] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchReceptionists = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/receptionists");
      const data = response.data?.data || response.data || [];

      setReceptionists(
        Array.isArray(data) ? data : data.receptionists || []
      );
    } catch (err) {
      setError(err?.message || "Unable to load receptionists.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReceptionists();
  }, []);

  const filteredReceptionists = receptionists.filter((receptionist) => {
    const searchValue = search.toLowerCase();

    return (
      receptionist.name?.toLowerCase().includes(searchValue) ||
      receptionist.email?.toLowerCase().includes(searchValue) ||
      receptionist.mobile?.includes(searchValue) ||
      receptionist.clinicId?.name?.toLowerCase().includes(searchValue) ||
      receptionist.clinic?.name?.toLowerCase().includes(searchValue)
    );
  });

  const handleDelete = async () => {
    if (!selectedReceptionist) return;

    try {
      setDeleteLoading(true);

      const id = selectedReceptionist._id || selectedReceptionist.id;

      await api.delete(`/receptionists/${id}`);

      setSelectedReceptionist(null);
      await fetchReceptionists();
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Unable to delete receptionist.");
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading receptionists..." />;
  }

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Manage Receptionists</h1>
          <p>View and manage clinic receptionist accounts.</p>
        </div>

        <Link
          to="/admin/receptionists/add"
          className="btn btn-primary"
        >
          <Plus size={18} />
          Add Receptionist
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <div className="search-box">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search by name, email or mobile..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="data-table">

          <thead>
            <tr>
              <th>Receptionist</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Clinic</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredReceptionists.length > 0 ? (
              filteredReceptionists.map((receptionist) => {
                const id = receptionist._id || receptionist.id;

                return (
                  <tr key={id}>

                    <td>
                      <div className="table-name">
                        <UserRound size={17} />
                        {receptionist.name || "—"}
                      </div>
                    </td>

                    <td>{receptionist.email || "—"}</td>
                    <td>{receptionist.mobile || "—"}</td>

                    <td>
                      {receptionist.clinicId?.name ||
                        receptionist.clinic?.name ||
                        "—"}
                    </td>

                    <td>
                      <StatusBadge
                        status={
                          receptionist.isActive === false
                            ? "inactive"
                            : "active"
                        }
                      />
                    </td>

                    <td>
                      <div className="table-actions">

                        <Link
                          to={`/admin/receptionists/${id}`}
                          state={{ receptionist }}
                          className="action-btn view-btn"
                          title="View Receptionist"
                        >
                          <Eye size={17} />
                        </Link>

                        <Link
                          to={`/admin/receptionists/edit/${id}`}
                          className="action-btn edit-btn"
                          title="Edit Receptionist"
                        >
                          <Edit size={17} />
                        </Link>

                        <button
                          type="button"
                          className="action-btn delete-btn"
                          title="Delete Receptionist"
                          onClick={() =>
                            setSelectedReceptionist(receptionist)
                          }
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="6" className="empty-table">
                  No receptionists found.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

      <ConfirmDialog
        isOpen={Boolean(selectedReceptionist)}
        onClose={() => setSelectedReceptionist(null)}
        onConfirm={handleDelete}
        title="Delete Receptionist"
        message={`Are you sure you want to delete ${selectedReceptionist?.name || "this receptionist"}?`}
        confirmText="Delete"
        type="danger"
        loading={deleteLoading}
      />

    </div>
  );
}

export default ReceptionistList;
