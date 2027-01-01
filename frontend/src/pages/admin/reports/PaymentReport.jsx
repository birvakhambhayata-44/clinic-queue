
import { useEffect, useState } from "react";
import {
  IndianRupee,
  CreditCard,
  CheckCircle,
  Clock,
} from "lucide-react";

import api from "../../../services/api";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { formatCurrency, formatDate } from "../../../utils/formatDate";

function PaymentReport() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPaymentReport();
  }, []);

  const fetchPaymentReport = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reports/payments");

      const reportData =
        response.data?.data || response.data || [];

      setPayments(
        Array.isArray(reportData)
          ? reportData
          : reportData.payments || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load payment report."
      );
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = payments.reduce(
    (total, payment) =>
      total +
      (payment.status === "paid"
        ? Number(payment.amount || 0)
        : 0),
    0
  );

  const paidPayments = payments.filter(
    (payment) => payment.status === "paid"
  ).length;

  const pendingPayments = payments.filter(
    (payment) => payment.status === "pending"
  ).length;

  if (loading) {
    return <Loader message="Loading payment report..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Payment Report</h1>
          <p>View payment transactions and revenue details.</p>
        </div>
      </div>

      {error && <div className="alert-danger">{error}</div>}

      <div className="report-stats-grid">
        <div className="report-stat-card">
          <div className="report-stat-icon">
            <IndianRupee size={24} />
          </div>
          <div>
            <p>Total Revenue</p>
            <h3>{formatCurrency(totalRevenue)}</h3>
          </div>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon">
            <CreditCard size={24} />
          </div>
          <div>
            <p>Total Transactions</p>
            <h3>{payments.length}</h3>
          </div>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon">
            <CheckCircle size={24} />
          </div>
          <div>
            <p>Paid Payments</p>
            <h3>{paidPayments}</h3>
          </div>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon">
            <Clock size={24} />
          </div>
          <div>
            <p>Pending Payments</p>
            <h3>{pendingPayments}</h3>
          </div>
        </div>
      </div>

      <div className="table-container">
        <div className="table-header">
          <h3>Payment Transactions</h3>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Patient</th>
              <th>Appointment</th>
              <th>Amount</th>
              <th>Payment Method</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {payments.length > 0 ? (
              payments.map((payment) => (
                <tr key={payment._id || payment.id}>
                  <td>
                    {payment.transactionId ||
                      payment._id ||
                      "N/A"}
                  </td>

                  <td>
                    {payment.patientId?.name ||
                      payment.patientName ||
                      "N/A"}
                  </td>

                  <td>
                    {payment.appointmentId?.appointmentNumber ||
                      payment.appointmentNumber ||
                      "N/A"}
                  </td>

                  <td>
                    {formatCurrency(payment.amount || 0)}
                  </td>

                  <td>{payment.paymentMethod || "N/A"}</td>

                  <td>{formatDate(payment.paymentDate)}</td>

                  <td>
                    <StatusBadge status={payment.status || "pending"} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="empty-table">
                  No payment report data found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PaymentReport;
