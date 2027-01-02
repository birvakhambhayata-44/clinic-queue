
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CreditCard,
  IndianRupee,
  UserRound,
  CalendarDays,
  Stethoscope,
  Clock,
} from "lucide-react";

import { getAllAppointments } from "../../../services/appointmentService";
import { collectPayment, getAllPayments } from "../../../services/paymentService";
import Loader from "../../../components/Loader";
import { PAYMENT_METHODS } from "../../../utils/constants";
import { formatCurrency, formatDate, formatTime } from "../../../utils/formatDate";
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

      const [response, paymentResponse] = await Promise.all([
        getAllAppointments(),
        getAllPayments(),
      ]);
      const data = response.data?.data || response.data;
      const paymentData = paymentResponse.data?.data || paymentResponse.data;

      const appointmentData = Array.isArray(data)
        ? data
        : data?.appointments || [];
      const payments = Array.isArray(paymentData)
        ? paymentData
        : paymentData?.payments || [];
      const paidAppointmentIds = new Set(payments.map((payment) => {
        const id = payment.appointmentid?._id || payment.appointmentid?.id || payment.appointmentid;
        return id ? String(id) : "";
      }));

      setAppointments(
        appointmentData.filter(
          (appointment) =>
            (appointment.status || "").trim().toLowerCase() !== "cancelled" &&
            !paidAppointmentIds.has(String(appointment._id || appointment.id))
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
                  {formatDate(appointment.date)} {formatTime(appointment.date)} — {appointment.patientid?.name || appointment.patientId?.name || appointment.patientName || "Patient"} — {appointment.doctorid?.name || appointment.doctorId?.name || appointment.doctorName || "Doctor"} — {formatCurrency(appointment.fees || 0)}
                </option>
              ))}
            </select>
          </div>

          {appointments.length === 0 && (
            <div className="form-help-text">
              <p>There are no unpaid appointments available for payment.</p>
            </div>
          )}

          {selectedAppointment && (
            <div className="selected-appointment-info">
              <h4>Payment for Appointment #{String(selectedAppointment._id || selectedAppointment.id).slice(-6)}</h4>

              <p>
                <UserRound size={15} /> Patient:{" "}
                {selectedAppointment.patientid?.name || selectedAppointment.patientId?.name ||
                  selectedAppointment.patientName ||
                  "N/A"}
              </p>

              <p>
                <Stethoscope size={15} /> Doctor:{" "}
                {selectedAppointment.doctorid?.name || selectedAppointment.doctorId?.name ||
                  selectedAppointment.doctorName ||
                  "N/A"}
              </p>

              <p><CalendarDays size={15} /> Appointment Date: {formatDate(selectedAppointment.date)}</p>
              <p><Clock size={15} /> Appointment Time: {formatTime(selectedAppointment.date)}</p>
              <p>Status: <strong>{selectedAppointment.status || "pending"}</strong></p>

              <p>
                Amount Due:{" "}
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
                readOnly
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
                disabled={submitting || !selectedAppointment}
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
