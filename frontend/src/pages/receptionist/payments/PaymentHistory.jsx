
import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  CreditCard,
  IndianRupee,
} from "lucide-react";
import { Link } from "react-router-dom";

import { getAllPayments } from "../../../services/paymentService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { formatDate, formatTime, formatCurrency } from "../../../utils/formatDate";
import { useNotification } from "../../../context/NotificationContext";

function PaymentHistory() {
  const { showNotification } = useNotification();

  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);

      const response = await getAllPayments();
      const data = response.data?.data || response.data;

      setPayments(
        Array.isArray(data) ? data : data?.payments || []
      );
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load payment history.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredPayments = payments.filter((payment) => {
    const patientName =
      payment.patientid?.name || payment.patientId?.name ||
      payment.patientName ||
      "";

    const transactionId = payment.transactionId || "";
    const paymentId = payment._id || payment.id || "";

    const query = search.toLowerCase();

    const matchesSearch =
      patientName.toLowerCase().includes(query) ||
      transactionId.toLowerCase().includes(query) ||
      paymentId.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "all" ||
      (payment.paymentstatus || payment.status || "").toLowerCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalRevenue = payments
    .filter(
      (payment) =>
        (payment.paymentstatus || payment.status || "").toLowerCase() === "paid"
    )
    .reduce(
      (total, payment) =>
        total + Number(payment.amount || 0),
      0
    );

  const paidCount = payments.filter(
    (payment) => (payment.paymentstatus || payment.status) === "paid"
  ).length;

  const pendingCount = payments.filter(
    (payment) => (payment.paymentstatus || payment.status) === "pending"
  ).length;

  if (loading) {
    return <Loader message="Loading payment history..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Payment History</h1>
          <p>View and track patient payment transactions.</p>
        </div>

        <button
          className="btn-secondary"
          onClick={fetchPayments}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="payment-summary-grid">
        <div className="payment-summary-card">
          <IndianRupee size={24} />
          <div>
            <h3>{formatCurrency(totalRevenue)}</h3>
            <p>Total Revenue</p>
          </div>
        </div>

        <div className="payment-summary-card">
          <CreditCard size={24} />
          <div>
            <h3>{payments.length}</h3>
            <p>Total Transactions</p>
          </div>
        </div>

        <div className="payment-summary-card">
          <CreditCard size={24} />
          <div>
            <h3>{paidCount}</h3>
            <p>Paid Transactions</p>
          </div>
        </div>

        <div className="payment-summary-card">
          <CreditCard size={24} />
          <div>
            <h3>{pendingCount}</h3>
            <p>Pending Transactions</p>
          </div>
        </div>
      </div>

      <div className="payment-filter-row">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search patient or transaction..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <div className="table-container">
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
            {filteredPayments.length > 0 ? (
              filteredPayments.map((payment) => {
                const appointment = payment.appointmentid || payment.appointmentId;
                const appointmentId = appointment?._id || appointment?.id || (typeof appointment === "string" ? appointment : "");
                return (
                <tr key={payment._id || payment.id}>
                  <td>
                    {payment.transactionId ||
                      (payment._id || payment.id || "").slice(-8)}
                  </td>

                  <td>
                    {payment.patientid?.name || payment.patientId?.name ||
                      payment.patientName ||
                      "N/A"}
                  </td>

                  <td>
                    {appointmentId ? (
                      appointment?.date ? (
                        <Link to={`/receptionist/appointments/${appointmentId}`} className="payment-appointment-time">
                          {formatTime(appointment.date)}
                        </Link>
                      ) : "N/A"
                    ) : "N/A"}
                  </td>

                  <td>
                    <strong>
                      {formatCurrency(payment.amount || 0)}
                    </strong>
                  </td>

                  <td>
                    {payment.paymentmethod || payment.paymentMethod || "N/A"}
                  </td>

                  <td>
                    {payment.paidAt
                      ? formatDate(payment.paidAt)
                      : payment.createdAt
                      ? formatDate(payment.createdAt)
                      : payment.date
                        ? formatDate(payment.date)
                        : "N/A"}
                  </td>

                  <td>
                    <StatusBadge
                      status={payment.paymentstatus || payment.status || "pending"}
                    />
                  </td>
                </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="7" className="empty-table">
                  No payment records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PaymentHistory;
