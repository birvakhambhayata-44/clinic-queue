
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function RoleBasedRoute({ allowedRoles = [] }) {
  const { user, role, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return null;
  }

  // Redirect unauthenticated users.
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Get the user's role.
  const userRole = role || user?.role;

  // Check whether the user's role is permitted.
  if (!allowedRoles.includes(userRole)) {
    const roleHomePages = {
      admin: "/admin/dashboard",
      receptionist: "/receptionist/dashboard",
      doctor: "/doctor/dashboard",
      patient: "/patient/dashboard",
    };

    return (
      <Navigate
        to={roleHomePages[userRole] || "/login"}
        replace
      />
    );
  }

  return <Outlet />;
}

export default RoleBasedRoute;
