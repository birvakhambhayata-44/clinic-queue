
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Save, ArrowLeft, CalendarDays } from "lucide-react";

import { getAllPatients } from "../../../services/patientService";
import { getAllDoctors } from "../../../services/doctorService";
import { bookAppointment } from "../../../services/appointmentService";
import Loader from "../../../components/Loader";
import { useNotification } from "../../../context/NotificationContext";
import { getTodayDate } from "../../../utils/formatDate";

function BookAppointment() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showNotification } = useNotification();

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [formData, setFormData] = useState({
    patientId: searchParams.get("patientId") || "",
    doctorId: "",
    date: getTodayDate(),
    time: "",
    reason: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchFormData();
  }, []);

  const fetchFormData = async () => {
    try {
      setLoading(true);

      const [patientResponse, doctorResponse] = await Promise.all([
        getAllPatients(),
        getAllDoctors(),
      ]);

      const patientData =
        patientResponse.data?.data || patientResponse.data || [];

      const doctorData =
        doctorResponse.data?.data || doctorResponse.data || [];

      setPatients(
        Array.isArray(patientData)
          ? patientData
          : patientData.patients || []
      );

      setDoctors(
        Array.isArray(doctorData)
          ? doctorData
          : doctorData.doctors || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load patient and doctor information."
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

  const selectedDoctor = doctors.find(
    (doctor) =>
      (doctor._id || doctor.id) === formData.doctorId
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.patientId ||
      !formData.doctorId ||
      !formData.date ||
      !formData.time
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      setSaving(true);

      await bookAppointment({
        ...formData,
        fees: Number(selectedDoctor?.fees || 0),
      });

      showNotification(
        "Appointment booked successfully.",
        "success"
      );

      navigate("/receptionist/appointments");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to book appointment."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader message="Loading appointment form..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Book Appointment</h1>
          <p>Schedule a new patient appointment.</p>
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
            <CalendarDays size={19} />
            Appointment Information
          </h3>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="patientId">Select Patient *</label>

              <select
                id="patientId"
                name="patientId"
                value={formData.patientId}
                onChange={handleChange}
                required
              >
                <option value="">Select Patient</option>

                {patients.map((patient) => (
                  <option
                    key={patient._id || patient.id}
                    value={patient._id || patient.id}
                  >
                    {patient.name || patient.patientName} -{" "}
                    {patient.mobile}
                  </option>
                ))}
              </select>
            </div>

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

                {doctors
                  .filter(
                    (doctor) =>
                      doctor.isavailable ??
                      doctor.isAvailable ??
                      true
                  )
                  .map((doctor) => (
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

            <div className="form-group">
              <label htmlFor="fees">Consultation Fees</label>

              <input
                id="fees"
                type="text"
                value={`₹${Number(selectedDoctor?.fees || 0).toFixed(2)}`}
                readOnly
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
                placeholder="Enter reason for appointment"
                required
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
              {saving ? "Booking..." : "Book Appointment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BookAppointment;
