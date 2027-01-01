
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  Stethoscope,
  IndianRupee,
  ArrowLeft,
  Save,
} from "lucide-react";

import { getAvailableDoctors } from "../../../services/doctorService";
import { bookAppointment } from "../../../services/appointmentService";
import Loader from "../../../components/Loader";
import { useNotification } from "../../../context/NotificationContext";
import { getTodayDate } from "../../../utils/formatDate";

function BookAppointment() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showNotification } = useNotification();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    doctorId: searchParams.get("doctorId") || "",
    appointmentDate: "",
    appointmentTime: "",
    reason: "",
  });

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoading(true);

      const response = await getAvailableDoctors();
      const data = response.data?.data || response.data;

      const list = Array.isArray(data)
        ? data
        : data?.doctors || [];

      setDoctors(list);

      const selectedDoctorId = searchParams.get("doctorId");

      if (
        selectedDoctorId &&
        !list.some(
          (doctor) =>
            String(doctor._id || doctor.id) ===
            String(selectedDoctorId)
        )
      ) {
        showNotification(
          "The selected doctor is not currently available.",
          "error"
        );
      }
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load available doctors.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const selectedDoctor = doctors.find(
    (doctor) =>
      String(doctor._id || doctor.id) ===
      String(formData.doctorId)
  );

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.doctorId) {
      showNotification("Please select a doctor.", "error");
      return;
    }

    if (!formData.appointmentDate || !formData.appointmentTime) {
      showNotification(
        "Please select an appointment date and time.",
        "error"
      );
      return;
    }

    if (formData.appointmentDate < getTodayDate()) {
      showNotification(
        "Appointment date cannot be in the past.",
        "error"
      );
      return;
    }

    try {
      setSaving(true);

      await bookAppointment({
        doctorId: formData.doctorId,
        appointmentDate: formData.appointmentDate,
        appointmentTime: formData.appointmentTime,
        reason: formData.reason,
        fees: Number(selectedDoctor?.fees || 0),
      });

      showNotification(
        "Appointment request submitted successfully.",
        "success"
      );

      navigate("/patient/appointments");
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to book appointment.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader message="Loading available doctors..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Book Appointment</h1>
          <p>Choose a doctor and request an appointment.</p>
        </div>

        <Link
          to="/patient/appointments"
          className="btn-secondary"
        >
          <ArrowLeft size={17} />
          Back
        </Link>
      </div>

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group form-full-width">
              <label>
                <Stethoscope size={16} /> Select Doctor *
              </label>

              <select
                name="doctorId"
                value={formData.doctorId}
                onChange={handleChange}
                required
              >
                <option value="">Choose a doctor</option>

                {doctors.map((doctor) => (
                  <option
                    key={doctor._id || doctor.id}
                    value={doctor._id || doctor.id}
                  >
                    Dr. {doctor.name} - {doctor.specialization}
                  </option>
                ))}
              </select>
            </div>

            {selectedDoctor && (
              <div className="selected-doctor-info form-full-width">
                <h3>Selected Doctor</h3>
                <p>
                  <strong>Name:</strong> Dr. {selectedDoctor.name}
                </p>
                <p>
                  <strong>Specialization:</strong>{" "}
                  {selectedDoctor.specialization}
                </p>
                <p>
                  <strong>Clinic:</strong>{" "}
                  {selectedDoctor.clinicId?.name ||
                    selectedDoctor.clinicName ||
                    "Not assigned"}
                </p>
                <p>
                  <strong>Consultation Fee:</strong>{" "}
                  ₹{Number(selectedDoctor.fees || 0).toFixed(2)}
                </p>
              </div>
            )}

            <div className="form-group">
              <label>
                <CalendarDays size={16} /> Appointment Date *
              </label>

              <input
                type="date"
                name="appointmentDate"
                min={getTodayDate()}
                value={formData.appointmentDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>
                <Clock size={16} /> Appointment Time *
              </label>

              <input
                type="time"
                name="appointmentTime"
                value={formData.appointmentTime}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group form-full-width">
              <label>Reason for Appointment</label>

              <textarea
                name="reason"
                rows="4"
                value={formData.reason}
                onChange={handleChange}
                placeholder="Describe your symptoms or reason for visiting..."
              />
            </div>
          </div>

          {selectedDoctor && (
            <div className="appointment-fee-info">
              <IndianRupee size={19} />
              <span>
                Consultation Fee:{" "}
                <strong>
                  ₹{Number(selectedDoctor.fees || 0).toFixed(2)}
                </strong>
              </span>
            </div>
          )}

          <div className="form-actions">
            <button
              type="submit"
              className="btn-primary"
              disabled={saving || doctors.length === 0}
            >
              <Save size={17} />
              {saving ? "Booking..." : "Book Appointment"}
            </button>

            <Link
              to="/patient/appointments"
              className="btn-secondary"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BookAppointment;
