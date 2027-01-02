import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock, Users, UserRound } from "lucide-react";

import api from "../../../services/api";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { formatTime } from "../../../utils/formatDate";

function ScheduleDetails() {
  const { id } = useParams();
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get(`/doctor-schedules/${id}`);
        setSchedule(response.data?.data || response.data);
      } catch (err) {
        setError(err?.response?.data?.message || err?.message || "Unable to load schedule details.");
      } finally {
        setLoading(false);
      }
    };

    fetchSchedule();
  }, [id]);

  if (loading) return <Loader message="Loading schedule details..." />;

  if (error || !schedule) {
    return (
      <div className="page-container">
        <div className="alert alert-danger">{error || "Schedule not found."}</div>
        <Link to="/admin/schedules" className="btn btn-secondary">
          <ArrowLeft size={17} /> Back to Schedules
        </Link>
      </div>
    );
  }

  const doctor = schedule.doctorid || {};
  const available = schedule.isavailable !== false;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Doctor Schedule Details</h1>
          <p>View the doctor’s working hours and patient capacity.</p>
        </div>
        <div className="header-actions">
          <Link to="/admin/schedules" className="btn btn-secondary">
            <ArrowLeft size={17} /> Back
          </Link>
          <Link to={`/admin/schedules/edit/${schedule._id}`} className="btn btn-primary">
            Edit Schedule
          </Link>
        </div>
      </div>

      <div className="doctor-details-card">
        <div className="doctor-details-header">
          <div className="doctor-avatar"><CalendarDays size={38} /></div>
          <div>
            <h2>{schedule.day}</h2>
            <p>{doctor.name || "Doctor"}</p>
            <StatusBadge status={available ? "available" : "unavailable"} />
          </div>
        </div>

        <div className="doctor-details-grid">
          <div className="doctor-detail-item">
            <UserRound size={20} />
            <div><span>Doctor</span><strong>{doctor.name || "—"}</strong></div>
          </div>
          <div className="doctor-detail-item">
            <CalendarDays size={20} />
            <div><span>Working day</span><strong>{schedule.day || "—"}</strong></div>
          </div>
          <div className="doctor-detail-item">
            <Clock size={20} />
            <div><span>Working hours</span><strong>{formatTime(schedule.starttime)} – {formatTime(schedule.endtime)}</strong></div>
          </div>
          <div className="doctor-detail-item">
            <Users size={20} />
            <div><span>Maximum patients</span><strong>{schedule.maxpatients ?? 0}</strong></div>
          </div>
          <div className="doctor-detail-item">
            <CalendarDays size={20} />
            <div><span>Availability</span><strong>{available ? "Available" : "Unavailable"}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ScheduleDetails;
