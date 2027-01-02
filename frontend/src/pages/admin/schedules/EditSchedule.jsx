
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CalendarDays, Save, ArrowLeft } from "lucide-react";

import api from "../../../services/api";
import { getAllDoctors } from "../../../services/doctorService";
import { DAYS_OF_WEEK } from "../../../utils/constants";
import Loader from "../../../components/Loader";

function EditSchedule() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    doctorId: "",
    day: "",
    startTime: "",
    endTime: "",
    maxPatients: "",
    isAvailable: true,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [scheduleResponse, doctorResponse] = await Promise.all([
          api.get(`/doctor-schedules/${id}`),
          getAllDoctors(),
        ]);

        const scheduleData =
          scheduleResponse.data?.data || scheduleResponse.data;

        const schedule = scheduleData.schedule || scheduleData;

        const doctorData =
          doctorResponse.data?.data || doctorResponse.data || [];

        setDoctors(
          Array.isArray(doctorData)
            ? doctorData
            : doctorData.doctors || []
        );

        setFormData({
          doctorId:
            schedule.doctorid?._id ||
            schedule.doctorid ||
            schedule.doctor?._id ||
            schedule.doctor ||
            "",
          day: schedule.day || "",
          startTime: schedule.starttime || "",
          endTime: schedule.endtime || "",
          maxPatients: schedule.maxpatients ?? "",
          isAvailable:
            schedule.isAvailable ??
            schedule.isavailable ??
            true,
        });
      } catch (err) {
        setError(err?.message || "Unable to load schedule details.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.doctorId) {
      newErrors.doctorId = "Please select a doctor.";
    }

    if (!formData.day) {
      newErrors.day = "Please select a working day.";
    }

    if (!formData.startTime) {
      newErrors.startTime = "Start time is required.";
    }

    if (!formData.endTime) {
      newErrors.endTime = "End time is required.";
    }

    if (
      formData.startTime &&
      formData.endTime &&
      formData.startTime >= formData.endTime
    ) {
      newErrors.endTime = "End time must be after start time.";
    }

    if (
      !formData.maxPatients ||
      Number(formData.maxPatients) < 1 ||
      !Number.isInteger(Number(formData.maxPatients))
    ) {
      newErrors.maxPatients = "Enter a valid maximum patient count.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) return;

    try {
      setSaving(true);

      await api.put(`/doctor-schedules/${id}`, {
        day: formData.day,
        starttime: formData.startTime,
        endtime: formData.endTime,
        maxpatients: Number(formData.maxPatients),
        isavailable: formData.isAvailable,
      });

      navigate("/admin/schedules");
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Unable to update doctor schedule.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader message="Loading schedule details..." />;
  }

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Edit Doctor Schedule</h1>
          <p>Update doctor working hours and availability.</p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate("/admin/schedules")}
        >
          <ArrowLeft size={18} />
          Back
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <form className="form-card" onSubmit={handleSubmit}>

        <div className="form-section-title">
          <CalendarDays size={20} />
          <h3>Schedule Information</h3>
        </div>

        <div className="form-grid">

          <div className="form-group">
            <label>Select Doctor *</label>

            <select
              name="doctorId"
              value={formData.doctorId}
              onChange={handleChange}
            >
              <option value="">Select Doctor</option>

              {doctors.map((doctor) => (
                <option
                  key={doctor._id || doctor.id}
                  value={doctor._id || doctor.id}
                >
                  {doctor.name} - {doctor.specialization || "Doctor"}
                </option>
              ))}
            </select>

            {errors.doctorId && (
              <small className="error-text">{errors.doctorId}</small>
            )}
          </div>

          <div className="form-group">
            <label>Working Day *</label>

            <select
              name="day"
              value={formData.day}
              onChange={handleChange}
            >
              <option value="">Select Day</option>

              {DAYS_OF_WEEK.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>

            {errors.day && (
              <small className="error-text">{errors.day}</small>
            )}
          </div>

          <div className="form-group">
            <label>Start Time *</label>

            <input
              type="time"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
            />

            {errors.startTime && (
              <small className="error-text">{errors.startTime}</small>
            )}
          </div>

          <div className="form-group">
            <label>End Time *</label>

            <input
              type="time"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
            />

            {errors.endTime && (
              <small className="error-text">{errors.endTime}</small>
            )}
          </div>

          <div className="form-group">
            <label>Maximum Patients *</label>

            <input
              type="number"
              name="maxPatients"
              value={formData.maxPatients}
              onChange={handleChange}
              min="1"
              placeholder="Enter maximum patients"
            />

            {errors.maxPatients && (
              <small className="error-text">{errors.maxPatients}</small>
            )}
          </div>

        </div>

        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="isAvailable"
              checked={formData.isAvailable}
              onChange={handleChange}
            />
            Schedule Available
          </label>
        </div>

        <div className="form-actions">

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate("/admin/schedules")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
          >
            <Save size={18} />
            {saving ? "Updating..." : "Update Schedule"}
          </button>

        </div>

      </form>
    </div>
  );
}

export default EditSchedule;
