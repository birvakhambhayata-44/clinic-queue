
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Eye, Edit, Trash2, Search, Building2 } from "lucide-react";

import {
  getAllClinics,
  deleteClinic,
} from "../../../services/clinicService";

import Loader from "../../../components/Loader";
import ConfirmDialog from "../../../components/ConfirmDialog";
import StatusBadge from "../../../components/StatusBadge";

function ClinicList() {
  const [clinics, setClinics] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedClinic, setSelectedClinic] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchClinics = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllClinics();
      const data = response.data?.data || response.data || [];

      setClinics(
        Array.isArray(data) ? data : data.clinics || []
      );
    } catch (err) {
      setError(err?.message || "Unable to load clinics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClinics();
  }, []);

  const filteredClinics = clinics.filter((clinic) => {
    const searchValue = search.toLowerCase();

    return (
      clinic.name?.toLowerCase().includes(searchValue) ||
      clinic.address?.toLowerCase().includes(searchValue) ||
      clinic.city?.toLowerCase().includes(searchValue)
    );
  });

  const handleDelete = async () => {
    if (!selectedClinic) return;

    try {
      setDeleteLoading(true);

      await deleteClinic(selectedClinic._id || selectedClinic.id);

      setSelectedClinic(null);
      await fetchClinics();
    } catch (err) {
      setError(err?.message || "Unable to delete clinic.");
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading clinics..." />;
  }

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Manage Clinics</h1>
          <p>View and manage registered clinics.</p>
        </div>

        <Link to="/admin/clinics/add" className="btn btn-primary">
          <Plus size={18} /> Add Clinic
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
          placeholder="Search by clinic name, address or city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Clinic Name</th>
              <th>Address</th>
              <th>City</th>
              <th>Contact Number</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredClinics.length > 0 ? (
              filteredClinics.map((clinic) => (
                <tr key={clinic._id || clinic.id}>
                  <td>
                    <div className="table-name">
                      <Building2 size={17} />
                      {clinic.name}
                    </div>
                  </td>

                  <td>{clinic.address || "—"}</td>
                  <td>{clinic.city || "—"}</td>
                  <td>{clinic.mobile || clinic.phone || "—"}</td>

                  <td>
                    <StatusBadge
                      status={
                        clinic.isActive === false
                          ? "inactive"
                          : "active"
                      }
                    />
                  </td>

                  <td>
                    <div className="table-actions">

                      <Link
                        to={`/admin/clinics/${clinic._id || clinic.id}`}
                        className="action-btn view-btn"
                        title="View Clinic"
                      >
                        <Eye size={17} />
                      </Link>

                      <Link
                        to={`/admin/clinics/edit/${clinic._id || clinic.id}`}
                        className="action-btn edit-btn"
                        title="Edit Clinic"
                      >
                        <Edit size={17} />
                      </Link>

                      <button
                        type="button"
                        className="action-btn delete-btn"
                        title="Delete Clinic"
                        onClick={() => setSelectedClinic(clinic)}
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="empty-table">
                  No clinics found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        isOpen={Boolean(selectedClinic)}
        onClose={() => setSelectedClinic(null)}
        onConfirm={handleDelete}
        title="Delete Clinic"
        message={`Are you sure you want to delete ${selectedClinic?.name || "this clinic"}?`}
        confirmText="Delete"
        type="danger"
        loading={deleteLoading}
      />

    </div>
  );
}

export default ClinicList;
