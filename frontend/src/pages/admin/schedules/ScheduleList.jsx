
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  Search,
  CalendarDays,
  Clock,
} from "lucide-react";

import api from "../../../services/api";
import Loader from "../../../components/Loader";
import ConfirmDialog from "../../../components/ConfirmDialog";
import StatusBadge from "../../../components/StatusBadge";
import { formatTime } from "../../../utils/formatDate";

function ScheduleList() {
  const [schedules, setSchedules] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/doctor-schedules");
      const data = response.data?.data || response.data || [];

      setSchedules(
        Array.isArray(data) ? data : data.schedules || []
      );
    } catch (err) {
      setError(err?.message || "Unable to load doctor schedules.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  const filteredSchedules = schedules.filter((schedule) => {
    const doctorName =
      schedule.doctorid?.name ||
      schedule.doctor?.name ||
      schedule.doctorName ||
      "";

    const clinicName =
      schedule.doctorid?.clinicid?.clinicname ||
      schedule.clinicId?.name ||
      schedule.clinic?.name ||
      "";

    const searchValue = search.toLowerCase();

    return (
      doctorName.toLowerCase().includes(searchValue) ||
      clinicName.toLowerCase().includes(searchValue) ||
      schedule.day?.toLowerCase().includes(searchValue)
    );
  });

  const handleDelete = async () => {
    if (!selectedSchedule) return;

    try {
      setDeleteLoading(true);

      const id = selectedSchedule._id || selectedSchedule.id;

      await api.delete(`/doctor-schedules/${id}`);

      setSelectedSchedule(null);
      await fetchSchedules();
    } catch (err) {
      setError(err?.message || "Unable to delete schedule.");
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading doctor schedules..." />;
  }

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Doctor Schedules</h1>
          <p>Manage doctor working days and timings.</p>
        </div>

        <Link
          to="/admin/schedules/add"
          className="btn btn-primary"
        >
          <Plus size={18} />
          Add Schedule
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
          placeholder="Search doctor, clinic or day..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="data-table">

          <thead>
            <tr>
              <th>Doctor</th>
              <th>Clinic</th>
              <th>Day</th>
              <th>Start Time</th>
              <th>End Time</th>
              <th>Max Patients</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredSchedules.length > 0 ? (
              filteredSchedules.map((schedule) => {
                const scheduleId = schedule._id || schedule.id;

                return (
                  <tr key={scheduleId}>

                    <td>
                      {schedule.doctorid?.name ||
                        schedule.doctor?.name ||
                        schedule.doctorName ||
                        "Not available"}
                    </td>

                    <td>
                      {schedule.doctorid?.clinicid?.clinicname ||
                        schedule.clinicId?.name ||
                        schedule.clinic?.name ||
                        "—"}
                    </td>

                    <td>
                      <div className="table-name">
                        <CalendarDays size={16} />
                        {schedule.day || "—"}
                      </div>
                    </td>

                    <td>
                      {schedule.starttime
                        ? formatTime(schedule.starttime)
                        : "—"}
                    </td>

                    <td>
                      {schedule.endtime
                        ? formatTime(schedule.endtime)
                        : "—"}
                    </td>

                    <td>{schedule.maxpatients ?? "—"}</td>

                    <td>
                      <StatusBadge
                        status={
                          schedule.isAvailable === false ||
                          schedule.isavailable === false
                            ? "inactive"
                            : "active"
                        }
                      />
                    </td>

                    <td>
                      <div className="table-actions">

                        <Link
                          to={`/admin/schedules/${scheduleId}`}
                          className="action-btn view-btn"
                          title="View Schedule"
                        >
                          <Eye size={17} />
                        </Link>

                        <Link
                          to={`/admin/schedules/edit/${scheduleId}`}
                          className="action-btn edit-btn"
                          title="Edit Schedule"
                        >
                          <Edit size={17} />
                        </Link>

                        <button
                          type="button"
                          className="action-btn delete-btn"
                          title="Delete Schedule"
                          onClick={() => setSelectedSchedule(schedule)}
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
                <td colSpan="8" className="empty-table">
                  No doctor schedules found.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

      <ConfirmDialog
        isOpen={Boolean(selectedSchedule)}
        onClose={() => setSelectedSchedule(null)}
        onConfirm={handleDelete}
        title="Delete Doctor Schedule"
        message="Are you sure you want to delete this doctor schedule?"
        confirmText="Delete"
        type="danger"
        loading={deleteLoading}
      />

    </div>
  );
}

export default ScheduleList;
