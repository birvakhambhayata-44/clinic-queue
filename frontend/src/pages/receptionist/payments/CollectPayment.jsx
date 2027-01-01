
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CreditCard,
  IndianRupee,
  UserRound,
  CalendarDays,
} from "lucide-react";

import { getAllAppointments } from "../../../services/appointmentService";
import { collectPayment } from "../../../services/paymentService";
import Loader from "../../../components/Loader";
import { PAYMENT_METHODS } from "../../../utils/constants";
import { formatCurrency } from "../../../utils/formatDate";
import { useNotification } from "../../../context/NotificationContext";

function CollectPayment() {
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    appointmentId: "",
    amount: "",
    paymentMethod: "Cash",
    transactionId: "",
    notes: "",
  });

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);

      const response = await getAllAppointments();
      const data = response.data?.data || response.data;

      const appointmentData = Array.isArray(data)
        ? data
        : data?.appointments || [];

      setAppointments(
        appointmentData.filter(
          (appointment) =>
            !["cancelled", "completed"].includes(
              (appointment.status || "").toLowerCase()
            )
        )
      );
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load appointments.",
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

    if (name === "appointmentId") {
      const appointment = appointments.find(
        (item) => (item._id || item.id) === value
      );

      setFormData((prev) => ({
        ...prev,
        appointmentId: value,
        amount: appointment?.fees ?? "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.appointmentId) {
      showNotification("Please select an appointment.", "error");
      return;
    }

    if (!formData.amount || Number(formData.amount) <= 0) {
      showNotification("Enter a valid payment amount.", "error");
      return;
    }

    try {
      setSubmitting(true);

      await collectPayment({
        ...formData,
        amount: Number(formData.amount),
      });

      showNotification("Payment collected successfully.", "success");

      navigate("/receptionist/payments");
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to collect payment.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader message="Loading payment form..." />;
  }

  const selectedAppointment = appointments.find(
    (item) =>
      (item._id || item.id) === formData.appointmentId
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Collect Payment</h1>
          <p>Collect consultation fees from patients.</p>
        </div>
      </div>

      <div className="form-card">
        <div className="form-section-title">
          <CreditCard size={21} />
          <h3>Payment Information</h3>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>
              <CalendarDays size={16} />
              Select Appointment *
            </label>

            <select
              name="appointmentId"
              value={formData.appointmentId}
              onChange={handleChange}
              required
            >
              <option value="">Choose appointment</option>

              {appointments.map((appointment) => (
                <option
                  key={appointment._id || appointment.id}
                  value={appointment._id || appointment.id}
                >
                  {appointment.patientId?.name ||
                    appointment.patientName ||
                    "Patient"}{" "}
                  -{" "}
                  {appointment.doctorId?.name ||
                    appointment.doctorName ||
                    "Doctor"}{" "}
                  - {appointment.date
                    ? new Date(appointment.date).toLocaleDateString()
                    : "Date unavailable"}
                </option>
              ))}
            </select>
          </div>

          {selectedAppointment && (
            <div className="selected-appointment-info">
              <h4>Appointment Details</h4>

              <p>
                <UserRound size={15} /> Patient:{" "}
                {selectedAppointment.patientId?.name ||
                  selectedAppointment.patientName ||
                  "N/A"}
              </p>

              <p>
                Doctor:{" "}
                {selectedAppointment.doctorId?.name ||
                  selectedAppointment.doctorName ||
                  "N/A"}
              </p>

              <p>
                Appointment Fee:{" "}
                {formatCurrency(selectedAppointment.fees || 0)}
              </p>
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label>
                <IndianRupee size={16} />
                Payment Amount *
              </label>

              <input
                type="number"
                name="amount"
                min="1"
                step="0.01"
                placeholder="Enter amount"
                value={formData.amount}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Payment Method *</label>

              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
                required
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group form-full-width">
              <label>Transaction ID</label>

              <input
                type="text"
                name="transactionId"
                placeholder="Enter transaction ID (optional)"
                value={formData.transactionId}
                onChange={handleChange}
              />
            </div>

            <div className="form-group form-full-width">
              <label>Notes</label>

              <textarea
                name="notes"
                rows="3"
                placeholder="Enter payment notes (optional)"
                value={formData.notes}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() =>
                navigate("/receptionist/payments")
              }
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn-primary"
              disabled={submitting}
            >
              <CreditCard size={18} />
              {submitting ? "Processing..." : "Collect Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CollectPayment;
