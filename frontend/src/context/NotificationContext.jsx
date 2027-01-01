
import { createContext, useCallback, useContext, useState } from "react";

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const [notification, setNotification] = useState(null);

  const closeNotification = useCallback(() => {
    setNotification(null);
  }, []);

  const showNotification = useCallback(
    (message, type = "success", duration = 3000) => {
      setNotification({ message, type });

      if (window.notificationTimer) {
        clearTimeout(window.notificationTimer);
      }

      window.notificationTimer = setTimeout(() => {
        setNotification(null);
        window.notificationTimer = null;
      }, duration);
    },
    []
  );

  const value = {
    notification,
    showNotification,
    closeNotification,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotification must be used inside NotificationProvider"
    );
  }

  return context;
};

export default NotificationProvider;
