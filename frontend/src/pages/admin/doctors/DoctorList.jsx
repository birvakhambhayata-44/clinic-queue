
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Eye, Edit, Trash2, Search } from "lucide-react";

import {
  getAllDoctors,
  deleteDoctor,
} from "../../../services/doctorService";

import Loader from "../../../components/Loader";
import ConfirmDialog from "../../../components/ConfirmDialog";
import StatusBadge from "../../../components/StatusBadge";

function DoctorList() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllDoctors();
      const data = response.data?.data || response.data || [];

      setDoctors(Array.isArray(data) ? data : data.doctors || []);
    } catch (err) {
      setError(err?.message || "Unable to load doctors.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const filteredDoctors = doctors.filter((doctor) => {
    const searchValue = search.toLowerCase();

    return (
      doctor.name?.toLowerCase().includes(searchValue) ||
      doctor.specialization?.toLowerCase().includes(searchValue) ||
      doctor.qualification?.toLowerCase().includes(searchValue)
    );
  });

  const handleDelete = async () => {
    if (!selectedDoctor) return;

    try {
      setDeleteLoading(true);

      await deleteDoctor(selectedDoctor._id || selectedDoctor.id);

      setSelectedDoctor(null);
      await fetchDoctors();
    } catch (err) {
      setError(err?.message || "Unable to delete doctor.");
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading doctors..." />;
  }

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Manage Doctors</h1>
          <p>View and manage registered doctors.</p>
        </div>

        <Link
          to="/admin/doctors/add"
          className="btn btn-primary"
        >
          <Plus size={18} /> Add Doctor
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
          placeholder="Search by name, specialization or qualification..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Doctor Name</th>
              <th>Specialization</th>
              <th>Qualification</th>
              <th>Fees</th>
              <th>Availability</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredDoctors.length > 0 ? (
              filteredDoctors.map((doctor) => (
                <tr key={doctor._id || doctor.id}>
                  <td>{doctor.name}</td>
                  <td>{doctor.specialization || "—"}</td>
                  <td>{doctor.qualification || "—"}</td>
                  <td>₹{doctor.fees ?? 0}</td>

                  <td>
                    <StatusBadge
                      status={
                        doctor.isAvailable || doctor.isavalible
                          ? "available"
                          : "unavailable"
                      }
                    />
                  </td>

                  <td>
                    <div className="table-actions">
                      <Link
                        to={`/admin/doctors/${doctor._id || doctor.id}`}
                        className="action-btn view-btn"
                        title="View Doctor"
                      >
                        <Eye size={17} />
                      </Link>

                      <Link
                        to={`/admin/doctors/edit/${doctor._id || doctor.id}`}
                        className="action-btn edit-btn"
                        title="Edit Doctor"
                      >
                        <Edit size={17} />
                      </Link>

                      <button
                        type="button"
                        className="action-btn delete-btn"
                        title="Delete Doctor"
                        onClick={() => setSelectedDoctor(doctor)}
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
                  No doctors found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        isOpen={Boolean(selectedDoctor)}
        onClose={() => setSelectedDoctor(null)}
        onConfirm={handleDelete}
        title="Delete Doctor"
        message={`Are you sure you want to delete ${selectedDoctor?.name || "this doctor"}?`}
        confirmText="Delete"
        type="danger"
        loading={deleteLoading}
      />

    </div>
  );
}

export default DoctorList;
