import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, Ticket, UserRound } from "lucide-react";

import { getAllPatients } from "../../../services/patientService";
import { getAllAppointments } from "../../../services/appointmentService";
import { generateToken, getAllTokens } from "../../../services/tokenService";
import Loader from "../../../components/Loader";
import { useNotification } from "../../../context/NotificationContext";
import { formatDate, formatTime } from "../../../utils/formatDate";

const getAppointmentPatientId = (appointment) => {
  const patient = appointment.patientid || appointment.patientId || appointment.patient;
  return patient?._id || patient?.id || patient || "";
};

const getAppointmentDoctorName = (appointment) => {
  const doctor = appointment.doctorid || appointment.doctorId || appointment.doctor;
  return doctor?.name || appointment.doctorName || "Doctor";
};

const getTerminalStatus = (appointment) => {
  const status = (appointment.status || "").trim().toLowerCase();
  return status === "cancelled" ? "Cancelled" : status === "completed" ? "Completed" : "";
};

const getList = (response, key) => {
  let value = response;
  // Services return Axios response.data, while API endpoints wrap lists in { data }.
  for (let depth = 0; depth < 3 && value && !Array.isArray(value); depth += 1) {
    if (Array.isArray(value[key])) return value[key];
    value = value.data;
  }
  return Array.isArray(value) ? value : [];
};

function GenerateToken() {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [tokensByAppointmentId, setTokensByAppointmentId] = useState(new Map());
  const [patientId, setPatientId] = useState("");
  const [appointmentId, setAppointmentId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [patientResponse, appointmentResponse, tokenResponse] = await Promise.all([
        getAllPatients(),
        getAllAppointments(),
        getAllTokens(),
      ]);

      const patientList = getList(patientResponse, "patients");
      const appointmentList = getList(appointmentResponse, "appointments");
      const tokenList = getList(tokenResponse, "tokens");

      setPatients(patientList);
      setAppointments(appointmentList);
      setTokensByAppointmentId(new Map(tokenList.flatMap((token) => {
        const id = token.appointmentid?._id || token.appointmentid?.id || token.appointmentid;
        return id ? [[String(id), token]] : [];
      })));
    } catch (fetchError) {
      const message = fetchError.response?.data?.message || "Failed to load patients and appointments.";
      setError(message);
      showNotification(message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const patientAppointments = appointments.filter(
    (appointment) => String(getAppointmentPatientId(appointment)) === patientId
  );
  const activeAppointments = patientAppointments.filter((appointment) => !getTerminalStatus(appointment));
  const availableAppointments = activeAppointments.filter(
    (appointment) => !tokensByAppointmentId.has(String(appointment._id || appointment.id))
  );
  const selectedAppointment = patientAppointments.find(
    (appointment) => String(appointment._id || appointment.id) === appointmentId
  );
  const existingToken = appointmentId ? tokensByAppointmentId.get(appointmentId) : null;
  const selectedTerminalStatus = selectedAppointment ? getTerminalStatus(selectedAppointment) : "";

  const handlePatientChange = (event) => {
    setPatientId(event.target.value);
    setAppointmentId("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!patientId || !selectedAppointment) {
      showNotification("Select a patient and an appointment first.", "error");
      return;
    }
    if (selectedTerminalStatus) {
      showNotification(`A token cannot be generated for a ${selectedTerminalStatus.toLowerCase()} appointment.`, "error");
      return;
    }
    if (existingToken) {
      showNotification(`Token #${existingToken.tokenNo} already exists. Opening Token Management.`);
      navigate(`/receptionist/tokens?token=${encodeURIComponent(existingToken.tokenNo || "")}`);
      return;
    }

    try {
      setSubmitting(true);
      const response = await generateToken(appointmentId);
      showNotification(response.message || "Token generated successfully.", "success");
      navigate("/receptionist/tokens");
    } catch (submitError) {
      showNotification(submitError.response?.data?.message || "Failed to generate token.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader message="Loading token form..." />;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Generate Token</h1>
          <p>Select a patient appointment to generate or view its queue token.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={fetchData} disabled={loading}>
          Refresh appointments
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="form-card">
        <div className="form-section-title">
          <Ticket size={21} />
          <h3>Token Information</h3>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="token-patient"><UserRound size={16} /> Select Patient *</label>
            <select id="token-patient" value={patientId} onChange={handlePatientChange} required>
              <option value="">Choose patient</option>
              {patients.map((patient) => (
                <option key={patient._id || patient.id} value={patient._id || patient.id}>
                  {patient.name || patient.patientName || "Unnamed patient"}
                </option>
              ))}
            </select>
          </div>

          {patientId && patientAppointments.length === 0 && (
            <div className="form-help-text">
              <p>No appointments were found for this patient. Refresh appointments or choose another patient.</p>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="token-appointment"><CalendarDays size={16} /> Select Appointment *</label>
            <select
              id="token-appointment"
              value={appointmentId}
              onChange={(event) => setAppointmentId(event.target.value)}
              required
              disabled={!patientId}
            >
              <option value="">{patientId ? "Choose appointment" : "Choose patient first"}</option>
              {patientAppointments.map((appointment) => {
                const id = String(appointment._id || appointment.id);
                const terminalStatus = getTerminalStatus(appointment);
                const token = tokensByAppointmentId.get(id);
                const dateAndTime = appointment.date
                  ? `${formatDate(appointment.date)} at ${formatTime(appointment.date)}`
                  : "Date unavailable";
                return (
                  <option key={id} value={id}>
                    {getAppointmentDoctorName(appointment)} - {dateAndTime}
                    {terminalStatus ? ` - ${terminalStatus}` : token ? ` - Token #${token.tokenNo} already generated` : ""}
                  </option>
                );
              })}
            </select>
          </div>

          {patientId && patientAppointments.length === 0 && (
            <div className="form-help-text">
              <p>This patient has no appointments available for token generation.</p>
              <Link to={`/receptionist/appointments/book?patientId=${patientId}`} className="btn btn-primary">
                Book Appointment
              </Link>
            </div>
          )}

          {patientId && activeAppointments.length > 0 && availableAppointments.length === 0 && (
            <div className="form-help-text">
              <p>This patient already has a token for every active appointment. Select one above to view its token.</p>
              <Link to="/receptionist/tokens" className="btn btn-secondary">Open Token Management</Link>
            </div>
          )}

          {selectedAppointment && (
            <div className="selected-appointment-info">
              <h4>{existingToken ? "Existing Token" : "Selected Appointment"}</h4>
              <p>Doctor: {getAppointmentDoctorName(selectedAppointment)}</p>
              <p>Date: {selectedAppointment.date ? formatDate(selectedAppointment.date) : "Not available"}</p>
              <p>Time: {selectedAppointment.date ? formatTime(selectedAppointment.date) : "Not available"}</p>
              <p>Status: {selectedAppointment.status || "pending"}</p>
              {selectedTerminalStatus && (
                <p className="form-help-text">
                  This appointment is {selectedTerminalStatus.toLowerCase()}, so a queue token cannot be generated for it.
                </p>
              )}
              {existingToken && <p>Token: #{existingToken.tokenNo} ({existingToken.status})</p>}
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate("/receptionist/tokens")}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={submitting || !selectedAppointment}
            >
              <Ticket size={18} />
              {submitting ? "Generating..." : existingToken ? "View Existing Token" : selectedTerminalStatus ? "Token Unavailable" : "Generate Token"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default GenerateToken;

