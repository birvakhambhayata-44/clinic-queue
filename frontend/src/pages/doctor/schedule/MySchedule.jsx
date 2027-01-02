
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  Users,
  RefreshCw,
} from "lucide-react";

import api from "../../../services/api";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { DAYS_OF_WEEK } from "../../../utils/constants";
import { formatTime } from "../../../utils/formatDate";
import { useNotification } from "../../../context/NotificationContext";

function MySchedule() {
  const { showNotification } = useNotification();

  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSchedule();
  }, []);

  const fetchSchedule = async () => {
    try {
      setLoading(true);

      const doctorResponse = await api.get("/doctors/my-profile");
      const doctor = doctorResponse.data?.data || doctorResponse.data;

      if (!doctor?._id) {
        throw new Error("Doctor profile not found.");
      }

      const response = await api.get(`/doctor-schedules/doctor/${doctor._id}`);

      const data = response.data?.data || response.data;

      setSchedules(
        Array.isArray(data) ? data : data?.schedules || []
      );
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load your schedule.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const sortedSchedules = [...schedules].sort(
    (a, b) =>
      DAYS_OF_WEEK.indexOf(a.day) -
      DAYS_OF_WEEK.indexOf(b.day)
  );

  if (loading) {
    return <Loader message="Loading your schedule..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>My Schedule</h1>
          <p>View your weekly clinic working schedule.</p>
        </div>

        <button
          className="btn-secondary"
          onClick={fetchSchedule}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="schedule-info-card">
        <CalendarDays size={24} />
        <div>
          <h3>Weekly Schedule</h3>
          <p>
            Your assigned consultation days and working hours.
          </p>
        </div>
      </div>

      <div className="doctor-schedule-grid">
        {sortedSchedules.length > 0 ? (
          sortedSchedules.map((schedule) => (
            <div
              className="doctor-schedule-card"
              key={schedule._id || schedule.id}
            >
              <div className="schedule-card-header">
                <h3>{schedule.day}</h3>

                <StatusBadge
                    status={
                    schedule.isavailable ? "available" : "unavailable"
                  }
                />
              </div>

              <div className="schedule-card-detail">
                <Clock size={19} />
                <div>
                  <label>Working Hours</label>
                  <p>
                    {formatTime(schedule.starttime)} -{" "}
                    {formatTime(schedule.endtime)}
                  </p>
                </div>
              </div>

              <div className="schedule-card-detail">
                <Users size={19} />
                <div>
                  <label>Maximum Patients</label>
                  <p>{schedule.maxpatients || 0} Patients</p>
                </div>
              </div>

              <div className="schedule-card-detail">
                <CalendarDays size={19} />
                <div>
                  <label>Clinic</label>
                  <p>
                    {schedule.clinicId?.name ||
                      schedule.clinicName ||
                      "Assigned Clinic"}
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-schedule">
            <CalendarDays size={35} />
            <h3>No Schedule Found</h3>
            <p>
              Your weekly schedule has not been assigned yet.
              Please contact the administrator.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MySchedule;
