
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Save, ArrowLeft } from "lucide-react";

import {
  getAppointmentById,
  updateAppointment,
} from "../../../services/appointmentService";

import { getAllDoctors } from "../../../services/doctorService";
import Loader from "../../../components/Loader";
import { useNotification } from "../../../context/NotificationContext";
import { getTodayDate } from "../../../utils/formatDate";

function EditAppointment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [doctors, setDoctors] = useState([]);

  const [formData, setFormData] = useState({
    doctorId: "",
    date: "",
    time: "",
    reason: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAppointmentData();
  }, [id]);

  const fetchAppointmentData = async () => {
    try {
      setLoading(true);
      setError("");

      const [appointmentResponse, doctorResponse] =
        await Promise.all([
          getAppointmentById(id),
          getAllDoctors(),
        ]);

      const appointment =
        appointmentResponse.data?.data ||
        appointmentResponse.data;

      const doctorData =
        doctorResponse.data?.data ||
        doctorResponse.data ||
        [];

      setDoctors(
        Array.isArray(doctorData)
          ? doctorData
          : doctorData.doctors || []
      );

      setFormData({
        doctorId:
          appointment.doctorid?._id ||
          appointment.doctorid?.id ||
          appointment.doctorid ||
          appointment.doctorId?._id ||
          appointment.doctorId ||
          "",
        date: appointment.date
          ? appointment.date.substring(0, 10)
          : "",
        time: appointment.date ? new Date(appointment.date).toTimeString().slice(0, 5) : appointment.time || "",
        reason: appointment.reason || "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load appointment details."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.doctorId ||
      !formData.date ||
      !formData.time
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      setSaving(true);

      await updateAppointment(id, formData);

      showNotification(
        "Appointment updated successfully.",
        "success"
      );

      navigate("/receptionist/appointments");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update appointment."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader message="Loading appointment..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Edit Appointment</h1>
          <p>Update appointment information.</p>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={() => navigate("/receptionist/appointments")}
        >
          <ArrowLeft size={18} />
          Back
        </button>
      </div>

      <div className="form-card">
        {error && <div className="alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <h3 className="form-section-title">
            Appointment Information
          </h3>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="doctorId">Select Doctor *</label>

              <select
                id="doctorId"
                name="doctorId"
                value={formData.doctorId}
                onChange={handleChange}
                required
              >
                <option value="">Select Doctor</option>

                {doctors.map((doctor) => (
                  <option
                    key={doctor._id || doctor.id}
                    value={doctor._id || doctor.id}
                  >
                    {doctor.name} - {doctor.specialization}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">Appointment Date *</label>

              <input
                id="date"
                type="date"
                name="date"
                value={formData.date}
                min={getTodayDate()}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="time">Appointment Time *</label>

              <input
                id="time"
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group form-full-width">
              <label htmlFor="reason">Appointment Reason</label>

              <textarea
                id="reason"
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                rows="4"
                placeholder="Enter appointment reason"
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate("/receptionist/appointments")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn-primary"
              disabled={saving}
            >
              <Save size={18} />
              {saving ? "Updating..." : "Update Appointment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditAppointment;
