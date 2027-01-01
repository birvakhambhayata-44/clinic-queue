
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";

import { useNotification } from "../context/NotificationContext";

const Notification = () => {
  const { notification, closeNotification } = useNotification();

  if (!notification) {
    return null;
  }

  const notificationTypes = {
    success: {
      icon: CheckCircle,
      className: "notification-success",
    },
    error: {
      icon: XCircle,
      className: "notification-error",
    },
    warning: {
      icon: AlertTriangle,
      className: "notification-warning",
    },
    info: {
      icon: Info,
      className: "notification-info",
    },
  };

  const type = notificationTypes[notification.type] ||
    notificationTypes.success;

  const Icon = type.icon;

  return (
    <div className={`app-notification ${type.className}`}>
      <Icon size={22} className="notification-icon" />

      <div className="notification-content">
        <p>{notification.message}</p>
      </div>

      <button
        type="button"
        className="notification-close"
        onClick={closeNotification}
        aria-label="Close notification"
      >
        <X size={18} />
      </button>
    </div>
  );
};

export default Notification;
