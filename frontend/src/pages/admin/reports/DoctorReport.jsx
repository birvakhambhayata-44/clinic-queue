
import { useEffect, useState } from "react";
import { Stethoscope, Users, CalendarDays, IndianRupee } from "lucide-react";
import api from "../../../services/api";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { formatCurrency } from "../../../utils/formatDate";

function DoctorReport() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDoctorReport();
  }, []);

  const fetchDoctorReport = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reports/doctors");

      const reportData =
        response.data?.data || response.data || [];

      setDoctors(
        Array.isArray(reportData)
          ? reportData
          : reportData.doctors || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load doctor report."
      );
    } finally {
      setLoading(false);
    }
  };

  const totalAppointments = doctors.reduce(
    (total, doctor) =>
      total + Number(doctor.totalAppointments || 0),
    0
  );

  const totalCompleted = doctors.reduce(
    (total, doctor) =>
      total + Number(doctor.completedAppointments || 0),
    0
  );

  const totalRevenue = doctors.reduce(
    (total, doctor) =>
      total + Number(doctor.totalRevenue || 0),
    0
  );

  if (loading) {
    return <Loader message="Loading doctor report..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Doctor Report</h1>
          <p>View doctor-wise appointment and revenue details.</p>
        </div>
      </div>

      {error && <div className="alert-danger">{error}</div>}

      <div className="report-stats-grid">
        <div className="report-stat-card">
          <div className="report-stat-icon">
            <Stethoscope size={24} />
          </div>
          <div>
            <p>Total Doctors</p>
            <h3>{doctors.length}</h3>
          </div>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon">
            <CalendarDays size={24} />
          </div>
          <div>
            <p>Total Appointments</p>
            <h3>{totalAppointments}</h3>
          </div>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon">
            <Users size={24} />
          </div>
          <div>
            <p>Completed Appointments</p>
            <h3>{totalCompleted}</h3>
          </div>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon">
            <IndianRupee size={24} />
          </div>
          <div>
            <p>Total Revenue</p>
            <h3>{formatCurrency(totalRevenue)}</h3>
          </div>
        </div>
      </div>

      <div className="table-container">
        <div className="table-header">
          <h3>Doctor Performance</h3>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Doctor Name</th>
              <th>Specialization</th>
              <th>Total Appointments</th>
              <th>Completed</th>
              <th>Cancelled</th>
              <th>Revenue</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {doctors.length > 0 ? (
              doctors.map((doctor) => (
                <tr key={doctor._id || doctor.id}>
                  <td>
                    <strong>
                      {doctor.name || doctor.doctorName || "N/A"}
                    </strong>
                  </td>

                  <td>{doctor.specialization || "N/A"}</td>

                  <td>{doctor.totalAppointments || 0}</td>

                  <td>{doctor.completedAppointments || 0}</td>

                  <td>{doctor.cancelledAppointments || 0}</td>

                  <td>
                    {formatCurrency(doctor.totalRevenue || 0)}
                  </td>

                  <td>
                    <StatusBadge
                      status={
                        doctor.isAvailable ?? doctor.isavalible
                          ? "Available"
                          : "Unavailable"
                      }
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="empty-table">
                  No doctor report data found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DoctorReport;
