
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Stethoscope,
  UserRound,
  FileText,
  Save,
  ArrowLeft,
} from "lucide-react";

import api from "../../../services/api";
import { getTokenById } from "../../../services/tokenService";
import Loader from "../../../components/Loader";
import { useNotification } from "../../../context/NotificationContext";

function StartConsultation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [token, setToken] = useState(null);

  const [formData, setFormData] = useState({
    symptoms: "",
    diagnosis: "",
    prescription: "",
    notes: "",
    advice: "",
    followUpDate: "",
  });

  useEffect(() => {
    fetchConsultationDetails();
  }, [id]);

  const fetchConsultationDetails = async () => {
    try {
      setLoading(true);

      const response = await getTokenById(id);
      const data = response.data?.data || response.data;

      const tokenData = data?.token || data;
      setToken(tokenData);

      if (tokenData.status === "waiting") {
        showNotification(
          "Call this patient before starting consultation.",
          "error"
        );
        navigate("/doctor/queue");
        return;
      }

      if (tokenData.status === "completed") {
        showNotification(
          "This consultation is already completed.",
          "error"
        );
        navigate("/doctor/queue");
      }
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load consultation details.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.symptoms.trim()) {
      showNotification("Please enter patient symptoms.", "error");
      return;
    }

    if (!formData.diagnosis.trim()) {
      showNotification("Please enter the diagnosis.", "error");
      return;
    }

    try {
      setSaving(true);

      await api.post("/consultations", {
        tokenId: id,
        patientId:
          token.patientId?._id || token.patientId,
        appointmentId:
          token.appointmentId?._id || token.appointmentId,
        ...formData,
      });

      showNotification(
        "Consultation started and details saved successfully.",
        "success"
      );

      navigate("/doctor/queue");
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to save consultation.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader message="Loading consultation..." />;
  }

  if (!token) {
    return (
      <div className="page-container">
        <h2>Consultation record not found.</h2>
      </div>
    );
  }

  const patient = token.patientId || {};

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Start Consultation</h1>
          <p>Enter patient examination and consultation details.</p>
        </div>

        <button
          className="btn-secondary"
          onClick={() => navigate("/doctor/queue")}
        >
          <ArrowLeft size={17} />
          Back to Queue
        </button>
      </div>

      <div className="consultation-patient-card">
        <UserRound size={28} />
        <div>
          <h3>{patient.name || token.patientName || "Patient"}</h3>
          <p>
            Token: #{token.tokenNumber || "N/A"} |
            Status: {token.status}
          </p>
        </div>
      </div>

      <form
        className="form-card consultation-form"
        onSubmit={handleSubmit}
      >
        <div className="form-section-title">
          <Stethoscope size={20} />
          <h3>Consultation Information</h3>
        </div>

        <div className="form-group">
          <label>Symptoms *</label>
          <textarea
            name="symptoms"
            rows="3"
            value={formData.symptoms}
            onChange={handleChange}
            placeholder="Enter patient's symptoms..."
            required
          />
        </div>

        <div className="form-group">
          <label>Diagnosis *</label>
          <textarea
            name="diagnosis"
            rows="3"
            value={formData.diagnosis}
            onChange={handleChange}
            placeholder="Enter diagnosis..."
            required
          />
        </div>

        <div className="form-group">
          <label>Prescription</label>
          <textarea
            name="prescription"
            rows="4"
            value={formData.prescription}
            onChange={handleChange}
            placeholder="Enter prescribed medicines and dosage..."
          />
        </div>

        <div className="form-group">
          <label>Medical Advice</label>
          <textarea
            name="advice"
            rows="3"
            value={formData.advice}
            onChange={handleChange}
            placeholder="Enter advice for the patient..."
          />
        </div>

        <div className="form-group">
          <label>Additional Notes</label>
          <textarea
            name="notes"
            rows="3"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Enter additional consultation notes..."
          />
        </div>

        <div className="form-group">
          <label>Follow-up Date</label>
          <input
            type="date"
            name="followUpDate"
            value={formData.followUpDate}
            onChange={handleChange}
            min={new Date().toISOString().split("T")[0]}
          />
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate("/doctor/queue")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn-primary"
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Consultation"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default StartConsultation;
