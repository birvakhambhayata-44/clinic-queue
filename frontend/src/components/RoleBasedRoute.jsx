import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function RoleBasedRoute({ allowedRoles = [], children }) {
  const { user, role, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const userRole = role || user?.role;

  if (!allowedRoles.includes(userRole)) {
    const roleHomePages = {
      admin: "/admin/dashboard",
      receptionist: "/receptionist/dashboard",
      doctor: "/doctor/dashboard",
      patient: "/patient/dashboard",
    };

    return <Navigate to={roleHomePages[userRole] || "/login"} replace />;
  }

  return children || <Outlet />;
}

export default RoleBasedRoute;
