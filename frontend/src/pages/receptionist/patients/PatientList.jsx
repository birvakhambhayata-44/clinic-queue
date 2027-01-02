
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Eye, Edit, Trash2 } from "lucide-react";

import {
  getAllPatients,
  deletePatient,
  searchPatients,
} from "../../../services/patientService";

import Loader from "../../../components/Loader";
import ConfirmDialog from "../../../components/ConfirmDialog";
import StatusBadge from "../../../components/StatusBadge";
import SearchBar from "../../../components/SearchBar";
import { useNotification } from "../../../context/NotificationContext";

function PatientList() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { showNotification } = useNotification();

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      setLoading(true);

      const response = await getAllPatients();
      const data = response.data?.data || response.data || [];

      setPatients(Array.isArray(data) ? data : data.patients || []);
    } catch (error) {
      showNotification(
        error.response?.data?.message || "Failed to load patients.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (value = search) => {
    try {
      if (!value.trim()) {
        fetchPatients();
        return;
      }

      setLoading(true);

      const response = await searchPatients(value);
      const data = response.data?.data || response.data || [];

      setPatients(Array.isArray(data) ? data : data.patients || []);
    } catch (error) {
      showNotification(
        error.response?.data?.message || "Patient search failed.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);

      await deletePatient(deleteId);

      showNotification("Patient deleted successfully.", "success");

      setDeleteId(null);
      fetchPatients();
    } catch (error) {
      showNotification(
        error.response?.data?.message || "Failed to delete patient.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading && patients.length === 0) {
    return <Loader message="Loading patients..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Patient Management</h1>
          <p>View and manage registered patients.</p>
        </div>

        <Link
          to="/receptionist/patients/add"
          className="btn-primary"
        >
          <Plus size={18} />
          Add Patient
        </Link>
      </div>

      <div className="table-container">
        <div className="table-header">
          <h3>Patient List ({patients.length})</h3>

          <SearchBar
            value={search}
            onChange={setSearch}
            onSearch={handleSearch}
            placeholder="Search patient..."
          />
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Gender</th>
                <th>Age</th>
                <th>Blood Group</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {patients.length > 0 ? (
                patients.map((patient) => (
                  <tr key={patient._id || patient.id}>
                    <td>
                      <strong>
                        {patient.name || patient.patientName || "N/A"}
                      </strong>
                    </td>

                    <td>{patient.email || patient.userid?.email || "N/A"}</td>
                    <td>{patient.mobile || "N/A"}</td>
                    <td>{patient.gender || "N/A"}</td>
                    <td>{patient.age ?? "N/A"}</td>
                    <td>{patient.bloodGroup || patient.bloodgroup || "N/A"}</td>

                    <td>
                      <StatusBadge
                        status={patient.status || "active"}
                      />
                    </td>

                    <td>
                      <div className="table-actions">
                        <Link
                          to={`/receptionist/patients/${patient._id || patient.id}`}
                          className="action-btn view-btn"
                          title="View Patient"
                        >
                          <Eye size={16} />
                        </Link>

                        <Link
                          to={`/receptionist/patients/edit/${patient._id || patient.id}`}
                          className="action-btn edit-btn"
                          title="Edit Patient"
                        >
                          <Edit size={16} />
                        </Link>

                        <button
                          type="button"
                          className="action-btn delete-btn"
                          title="Delete Patient"
                          onClick={() =>
                            setDeleteId(patient._id || patient.id)
                          }
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="empty-table">
                    No patients found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Patient"
        message="Are you sure you want to delete this patient?"
        confirmText="Delete"
        type="danger"
        loading={deleting}
      />
    </div>
  );
}

export default PatientList;
