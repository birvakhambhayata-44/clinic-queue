
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  CheckCircle,
  ArrowLeft,
  UserRound,
  FileText,
  Save,
} from "lucide-react";

import api from "../../../services/api";
import { getTokenById, updateTokenStatus } from "../../../services/tokenService";
import Loader from "../../../components/Loader";
import { formatDate } from "../../../utils/formatDate";
import { useNotification } from "../../../context/NotificationContext";

function CompleteConsultation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [token, setToken] = useState(null);
  const [consultation, setConsultation] = useState(null);

  const [formData, setFormData] = useState({
    symptoms: "",
    diagnosis: "",
    prescription: "",
    advice: "",
    notes: "",
    followUpDate: "",
  });

  useEffect(() => {
    fetchConsultation();
  }, [id]);

  const fetchConsultation = async () => {
    try {
      setLoading(true);

      const tokenResponse = await getTokenById(id);
      const tokenData =
        tokenResponse.data?.data?.token ||
        tokenResponse.data?.data ||
        tokenResponse.data;

      setToken(tokenData);

      const consultationResponse = await api.get(
        `/consultations/token/${id}`
      );

      const consultationData =
        consultationResponse.data?.data?.consultation ||
        consultationResponse.data?.data ||
        consultationResponse.data;

      setConsultation(consultationData);

      setFormData({
        symptoms: consultationData.symptoms || "",
        diagnosis: consultationData.diagnosis || "",
        prescription: consultationData.prescription || "",
        advice: consultationData.advice || "",
        notes: consultationData.notes || "",
        followUpDate: consultationData.followUpDate
          ? String(consultationData.followUpDate).split("T")[0]
          : "",
      });
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load consultation information.",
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

    if (!formData.diagnosis.trim()) {
      showNotification("Please enter the final diagnosis.", "error");
      return;
    }

    try {
      setSaving(true);

      await api.put(
        `/consultations/${consultation._id || consultation.id}`,
        {
          ...formData,
          status: "completed",
        }
      );

      await updateTokenStatus(
        token._id || token.id,
        "completed"
      );

      showNotification(
        "Consultation completed successfully.",
        "success"
      );

      navigate("/doctor/appointments");
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to complete consultation.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader message="Loading consultation..." />;
  }

  if (!token || !consultation) {
    return (
      <div className="page-container">
        <h2>Consultation record not found.</h2>
        <button
          className="btn-secondary"
          onClick={() => navigate("/doctor/queue")}
        >
          <ArrowLeft size={17} />
          Back to Queue
        </button>
      </div>
    );
  }

  const patient = token.patientId || {};

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Complete Consultation</h1>
          <p>Review and finalize patient consultation details.</p>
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
            Token #{token.tokenNumber || "N/A"} |
            Consultation Date:{" "}
            {formatDate(consultation.createdAt)}
          </p>
        </div>
      </div>

      <form
        className="form-card consultation-form"
        onSubmit={handleSubmit}
      >
        <div className="form-section-title">
          <FileText size={20} />
          <h3>Final Consultation Report</h3>
        </div>

        <div className="form-group">
          <label>Symptoms *</label>
          <textarea
            name="symptoms"
            rows="3"
            value={formData.symptoms}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Final Diagnosis *</label>
          <textarea
            name="diagnosis"
            rows="3"
            value={formData.diagnosis}
            onChange={handleChange}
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
          />
        </div>

        <div className="form-group">
          <label>Medical Advice</label>
          <textarea
            name="advice"
            rows="3"
            value={formData.advice}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Additional Notes</label>
          <textarea
            name="notes"
            rows="3"
            value={formData.notes}
            onChange={handleChange}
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
            className="btn-success"
            disabled={saving}
          >
            <CheckCircle size={17} />
            {saving ? "Completing..." : "Complete Consultation"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CompleteConsultation;
