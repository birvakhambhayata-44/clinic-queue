
import { Menu, UserCircle, Bell } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

function Navbar({ onMenuClick }) {
  const { user, role } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const getPageTitle = () => {
    const segments = location.pathname
      .split("/")
      .filter(Boolean);

    const lastSegment = segments[segments.length - 1] || "Dashboard";

    return lastSegment
      .replace(/-/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const handleProfileClick = () => {
    if (role) {
      navigate(`/${role}/profile`);
    }
  };

  return (
    <nav className="app-navbar">
      {/* LEFT SECTION */}
      <div className="navbar-left">
        <button
          type="button"
          className="navbar-menu-btn"
          onClick={onMenuClick}
          aria-label="Toggle sidebar"
        >
          <Menu size={23} />
        </button>

        <h2 className="navbar-page-title">
          {getPageTitle()}
        </h2>
      </div>

      {/* RIGHT SECTION */}
      <div className="navbar-right">
        <button
          type="button"
          className="navbar-icon-btn"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={20} />
        </button>

        <button
          type="button"
          className="navbar-profile-btn"
          onClick={handleProfileClick}
        >
          <UserCircle size={25} />

          <span>
            {user?.name || "User"}
          </span>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
