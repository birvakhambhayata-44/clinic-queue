
import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  CreditCard,
  IndianRupee,
  CalendarDays,
  CheckCircle,
  Clock,
} from "lucide-react";

import { getMyPaymentHistory } from "../../../services/paymentService";
import Loader from "../../../components/Loader";
import StatusBadge from "../../../components/StatusBadge";
import { useNotification } from "../../../context/NotificationContext";
import { formatDate } from "../../../utils/formatDate";

function PaymentHistory() {
  const { showNotification } = useNotification();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);

      const response = await getMyPaymentHistory();
      const data = response.data?.data || response.data;

      setPayments(
        Array.isArray(data)
          ? data
          : data?.payments || []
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
    const query = search.toLowerCase();

    const transactionId =
      payment.transactionId ||
      payment.paymentId ||
      "";

    const appointmentId =
      payment.appointmentId?._id ||
      payment.appointmentId ||
      "";

    const matchesSearch =
      String(transactionId).toLowerCase().includes(query) ||
      String(appointmentId).toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "all" ||
      payment.status?.toLowerCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const paidPayments = payments.filter(
    (payment) => payment.status?.toLowerCase() === "paid"
  );

  const totalPaid = paidPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const pendingPayments = payments.filter(
    (payment) => payment.status?.toLowerCase() === "pending"
  ).length;

  if (loading) {
    return <Loader message="Loading payment history..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Payment History</h1>
          <p>View your consultation payments and transactions.</p>
        </div>

        <button
          className="btn-secondary"
          onClick={fetchPayments}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="payment-summary-grid">
        <div className="payment-summary-card">
          <div className="payment-summary-icon">
            <CreditCard size={23} />
          </div>
          <div>
            <span>Total Payments</span>
            <strong>{payments.length}</strong>
          </div>
        </div>

        <div className="payment-summary-card">
          <div className="payment-summary-icon">
            <IndianRupee size={23} />
          </div>
          <div>
            <span>Total Amount Paid</span>
            <strong>
              ₹{totalPaid.toFixed(2)}
            </strong>
          </div>
        </div>

        <div className="payment-summary-card">
          <div className="payment-summary-icon">
            <Clock size={23} />
          </div>
          <div>
            <span>Pending Payments</span>
            <strong>{pendingPayments}</strong>
          </div>
        </div>
      </div>

      <div className="payment-filter-row">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search transaction or appointment ID..."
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

      <div className="payment-summary-text">
        Showing {filteredPayments.length} of {payments.length} payments
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Appointment ID</th>
              <th>Amount</th>
              <th>Payment Method</th>
              <th>Payment Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredPayments.length > 0 ? (
              filteredPayments.map((payment) => (
                <tr key={payment._id || payment.id}>
                  <td>
                    {payment.transactionId ||
                      payment.paymentId ||
                      "N/A"}
                  </td>

                  <td>
                    {payment.appointmentId?._id ||
                      payment.appointmentId ||
                      "N/A"}
                  </td>

                  <td>
                    ₹{Number(payment.amount || 0).toFixed(2)}
                  </td>

                  <td>
                    {payment.paymentMethod ||
                      payment.method ||
                      "N/A"}
                  </td>

                  <td>
                    <span className="table-time">
                      <CalendarDays size={14} />
                      {formatDate(
                        payment.paymentDate ||
                          payment.createdAt
                      )}
                    </span>
                  </td>

                  <td>
                    <StatusBadge
                      status={payment.status || "pending"}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6">
                  <div className="empty-table">
                    <CheckCircle size={30} />
                    <p>No payment records found.</p>
                  </div>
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
