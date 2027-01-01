
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Stethoscope,
  UserRound,
  CalendarDays,
  RefreshCw,
  IndianRupee,
} from "lucide-react";

import { getAllDoctors } from "../../../services/doctorService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { useNotification } from "../../../context/NotificationContext";

function DoctorList() {
  const { showNotification } = useNotification();

  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoading(true);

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
    } finally {
      setLoading(false);
    }
  };

  const filteredDoctors = doctors.filter((doctor) => {
    const query = search.toLowerCase();

    return (
      (doctor.name || "").toLowerCase().includes(query) ||
      (doctor.specialization || "").toLowerCase().includes(query) ||
      (doctor.qualification || "").toLowerCase().includes(query) ||
      (doctor.clinicId?.name || doctor.clinicName || "")
        .toLowerCase()
        .includes(query)
    );
  });

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Find Doctors</h1>
          <p>Browse doctors and choose the right specialist.</p>
        </div>

        <button
          className="btn-secondary"
          onClick={fetchDoctors}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="doctor-search-section">
        <div className="search-box">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search doctor, specialization or clinic..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <Loader message="Loading doctors..." />
      ) : filteredDoctors.length > 0 ? (
        <div className="patient-doctor-grid">
          {filteredDoctors.map((doctor) => {
            const isAvailable =
              doctor.isAvailable ?? doctor.isavalible ?? true;

            return (
              <div
                className="patient-doctor-card"
                key={doctor._id || doctor.id}
              >
                <div className="patient-doctor-header">
                  <div className="patient-doctor-avatar">
                    <UserRound size={30} />
                  </div>

                  <StatusBadge
                    status={
                      isAvailable ? "available" : "unavailable"
                    }
                  />
                </div>

                <h3>Dr. {doctor.name}</h3>

                <p className="doctor-specialization">
                  <Stethoscope size={16} />
                  {doctor.specialization || "General Physician"}
                </p>

                <div className="patient-doctor-info">
                  <p>
                    <UserRound size={16} />
                    {doctor.qualification || "Qualification not available"}
                  </p>

                  <p>
                    <CalendarDays size={16} />
                    {doctor.clinicId?.name ||
                      doctor.clinicName ||
                      "Clinic not assigned"}
                  </p>

                  <p>
                    <IndianRupee size={16} />
                    Consultation Fee: ₹
                    {Number(doctor.fees || 0).toFixed(2)}
                  </p>
                </div>

                <div className="patient-doctor-actions">
                  <Link
                    to={`/patient/doctors/${doctor._id || doctor.id}`}
                    className="btn-secondary"
                  >
                    View Details
                  </Link>

                  <Link
                    to={`/patient/appointments/book?doctorId=${doctor._id || doctor.id}`}
                    className="btn-primary"
                  >
                    Book Appointment
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-schedule">
          <Stethoscope size={35} />
          <h3>No Doctors Found</h3>
          <p>Try searching with a different name or specialization.</p>
        </div>
      )}
    </div>
  );
}

export default DoctorList;
