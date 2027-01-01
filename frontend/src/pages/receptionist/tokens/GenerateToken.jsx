
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Ticket, UserRound, CalendarDays } from "lucide-react";

import api from "../../../services/api";
import { getAllPatients } from "../../../services/patientService";
import { getAllAppointments } from "../../../services/appointmentService";
import Loader from "../../../components/Loader";
import { useNotification } from "../../../context/NotificationContext";

function GenerateToken() {
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    patientId: "",
    appointmentId: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [patientResponse, appointmentResponse] =
        await Promise.all([
          getAllPatients(),
          getAllAppointments(),
        ]);

      const patientData =
        patientResponse.data?.data || patientResponse.data;

      const appointmentData =
        appointmentResponse.data?.data ||
        appointmentResponse.data;

      setPatients(
        Array.isArray(patientData)
          ? patientData
          : patientData?.patients || []
      );

      setAppointments(
        Array.isArray(appointmentData)
          ? appointmentData
          : appointmentData?.appointments || []
      );
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load patient and appointment data.",
        "error"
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

    if (!formData.patientId || !formData.appointmentId) {
      showNotification(
        "Please select a patient and appointment.",
        "error"
      );
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post("/tokens", formData);

      showNotification(
        response.data?.message || "Token generated successfully.",
        "success"
      );

      navigate("/receptionist/tokens");
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to generate token.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader message="Loading token form..." />;
  }

  const selectedAppointment = appointments.find(
    (appointment) =>
      (appointment._id || appointment.id) ===
      formData.appointmentId
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Generate Token</h1>
          <p>Generate a queue token for an appointment.</p>
        </div>
      </div>

      <div className="form-card">
        <div className="form-section-title">
          <Ticket size={21} />
          <h3>Token Information</h3>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>
              <UserRound size={16} /> Select Patient *
            </label>

            <select
              name="patientId"
              value={formData.patientId}
              onChange={(e) => {
                setFormData({
                  patientId: e.target.value,
                  appointmentId: "",
                });
              }}
              required
            >
              <option value="">Choose patient</option>

              {patients.map((patient) => (
                <option
                  key={patient._id || patient.id}
                  value={patient._id || patient.id}
                >
                  {patient.name || patient.patientName}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>
              <CalendarDays size={16} /> Select Appointment *
            </label>

            <select
              name="appointmentId"
              value={formData.appointmentId}
              onChange={handleChange}
              required
              disabled={!formData.patientId}
            >
              <option value="">Choose appointment</option>

              {appointments
                .filter((appointment) => {
                  const appointmentPatient =
                    appointment.patientId?._id ||
                    appointment.patientId?.id ||
                    appointment.patientId;

                  return (
                    String(appointmentPatient) ===
                      formData.patientId &&
                    !["cancelled", "completed"].includes(
                      (appointment.status || "").toLowerCase()
                    )
                  );
                })
                .map((appointment) => (
                  <option
                    key={appointment._id || appointment.id}
                    value={appointment._id || appointment.id}
                  >
                    {appointment.doctorId?.name ||
                      appointment.doctorName ||
                      "Doctor"}{" "}
                    -{" "}
                    {appointment.date
                      ? new Date(appointment.date).toLocaleDateString()
                      : "Date unavailable"}
                  </option>
                ))}
            </select>
          </div>

          {selectedAppointment && (
            <div className="selected-appointment-info">
              <h4>Selected Appointment</h4>
              <p>
                Doctor:{" "}
                {selectedAppointment.doctorId?.name ||
                  selectedAppointment.doctorName ||
                  "N/A"}
              </p>
              <p>
                Date:{" "}
                {selectedAppointment.date
                  ? new Date(
                      selectedAppointment.date
                    ).toLocaleDateString()
                  : "N/A"}
              </p>
              <p>
                Time: {selectedAppointment.time || "N/A"}
              </p>
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() =>
                navigate("/receptionist/tokens")
              }
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn-primary"
              disabled={submitting}
            >
              <Ticket size={18} />
              {submitting ? "Generating..." : "Generate Token"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default GenerateToken;
