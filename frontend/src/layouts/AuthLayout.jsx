
import { Outlet } from "react-router-dom";
import { Stethoscope, HeartPulse, ShieldCheck } from "lucide-react";
import Footer from "../components/Footer";

function AuthLayout() {
  return (
    <div className="auth-layout">

      {/* LEFT SIDE */}
      <div className="auth-sidebar">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <Stethoscope size={32} />
          </div>

          <h1>Clinic Queue</h1>
          <p>Management System</p>
        </div>

        <div className="auth-welcome">
          <h2>Welcome to Smart Healthcare Management</h2>

          <p>
            Manage appointments, track patient queues and
            simplify clinic operations with our system.
          </p>
        </div>

        <div className="auth-features">
          <div className="auth-feature">
            <HeartPulse size={22} />
            <span>Better Patient Management</span>
          </div>

          <div className="auth-feature">
            <Stethoscope size={22} />
            <span>Easy Doctor Scheduling</span>
          </div>

          <div className="auth-feature">
            <ShieldCheck size={22} />
            <span>Secure Access Management</span>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="auth-main">
        <div className="auth-content">
          <Outlet />
        </div>

        <Footer />
      </div>

    </div>
  );
}

export default AuthLayout;
