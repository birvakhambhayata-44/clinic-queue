
import { LogOut, UserCircle, Stethoscope } from "lucide-react";
import useAuth from "../hooks/useAuth";

function Header() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="app-header">
      {/* LEFT SECTION */}
      <div className="header-left">
        <img
          src="/logo.png"
          alt="Clinic Logo"
          className="header-logo"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />

        <div className="header-brand">
          <Stethoscope size={25} />
          <h2>Clinic Queue Management System</h2>
        </div>
      </div>

      {/* RIGHT SECTION */}
      <div className="header-right">
        {user && (
          <div className="header-user">
            <UserCircle size={22} />

            <div className="header-user-info">
              <span className="header-user-name">
                {user.name || "User"}
              </span>

              <span className="header-user-role">
                {user.role || ""}
              </span>
            </div>
          </div>
        )}

        <button
          type="button"
          className="header-logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Header;
