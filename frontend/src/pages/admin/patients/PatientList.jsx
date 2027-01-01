
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Eye,
  Search,
  Users,
  UserRound,
} from "lucide-react";

import {
  getAllPatients,
  searchPatients,
} from "../../../services/patientService";

import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";

function PatientList() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPatients = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllPatients();
      const data = response.data?.data || response.data || [];

      setPatients(
        Array.isArray(data) ? data : data.patients || []
      );
    } catch (err) {
      setError(err?.message || "Unable to load patients.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleSearch = async () => {
    if (!search.trim()) {
      fetchPatients();
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await searchPatients(search.trim());
      const data = response.data?.data || response.data || [];

      setPatients(
        Array.isArray(data) ? data : data.patients || []
      );
    } catch (err) {
      setError(err?.message || "Unable to search patients.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  if (loading) {
    return <Loader message="Loading patients..." />;
  }

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Patient Management</h1>
          <p>View and search all registered patients.</p>
        </div>

        <div className="page-header-info">
          <Users size={20} />
          <span>{patients.length} Patients</span>
        </div>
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
          placeholder="Search by patient name, email or mobile..."
          value={search}
          onChange={handleSearchChange}
          onKeyDown={handleKeyDown}
        />

        <button
          type="button"
          className="btn btn-primary"
          onClick={handleSearch}
        >
          Search
        </button>
      </div>

      <div className="table-container">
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
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {patients.length > 0 ? (
              patients.map((patient) => {
                const id = patient._id || patient.id;

                return (
                  <tr key={id}>

                    <td>
                      <div className="table-name">
                        <UserRound size={17} />
                        {patient.name || "—"}
                      </div>
                    </td>

                    <td>{patient.email || "—"}</td>
                    <td>{patient.mobile || "—"}</td>
                    <td>{patient.gender || "—"}</td>
                    <td>{patient.age ?? "—"}</td>
                    <td>{patient.bloodGroup || "—"}</td>

                    <td>
                      <StatusBadge
                        status={
                          patient.isActive === false
                            ? "inactive"
                            : "active"
                        }
                      />
                    </td>

                    <td>
                      <div className="table-actions">
                        <Link
                          to={`/admin/patients/${id}`}
                          className="action-btn view-btn"
                          title="View Patient Details"
                        >
                          <Eye size={17} />
                        </Link>
                      </div>
                    </td>

                  </tr>
                );
              })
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
  );
}

export default PatientList;
