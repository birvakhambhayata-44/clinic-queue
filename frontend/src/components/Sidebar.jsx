
import React from "react";
import { NavLink } from "react-router-dom";

const Sidebar = () => {
  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin",
      icon: "🏠",
      end: true
    },
    {
      name: "Doctors",
      icon: "👨‍⚕️",
      children: [
        { name: "Doctor List", path: "/admin/doctors" },
        { name: "Add Doctor", path: "/admin/doctors/add" }
      ]
    },
    {
      name: "Clinics",
      icon: "🏥",
      children: [
        { name: "Clinic List", path: "/admin/clinics" },
        { name: "Add Clinic", path: "/admin/clinics/add" }
      ]
    },
    {
      name: "Schedules",
      icon: "📅",
      children: [
        { name: "Schedule List", path: "/admin/schedules" },
        { name: "Add Schedule", path: "/admin/schedules/add" }
      ]
    },
    {
      name: "Receptionists",
      icon: "👩‍💼",
      children: [
        { name: "Receptionist List", path: "/admin/receptionists" },
        { name: "Add Receptionist", path: "/admin/receptionists/add" }
      ]
    },
    {
      name: "Patients",
      icon: "🧑",
      path: "/admin/patients"
    },
    {
      name: "Appointments",
      icon: "📋",
      path: "/admin/appointments"
    },
    {
      name: "Tokens",
      icon: "🎫",
      path: "/admin/tokens"
    },
    {
      name: "Payments",
      icon: "💳",
      path: "/admin/payments"
    },
    {
      name: "Reports",
      icon: "📊",
      children: [
        { name: "Dashboard Report", path: "/admin/reports" },
        { name: "Appointment Report", path: "/admin/reports/appointments" },
        { name: "Doctor Report", path: "/admin/reports/doctors" },
        { name: "Payment Report", path: "/admin/reports/payments" }
      ]
    },
    {
      name: "My Profile",
      icon: "👤",
      path: "/admin/profile"
    }
  ];

  return (
    <aside className="sidebar">
      <h2>🏥 Clinic Management</h2>

      <nav className="sidebar-menu">
        {menuItems.map((item) => (
          <div key={item.name} className="sidebar-group">

            {item.path ? (
              <NavLink
                to={item.path}
                end={item.end || false}
                className={({ isActive }) =>
                  isActive ? "sidebar-link active" : "sidebar-link"
                }
              >
                <span>{item.icon}</span>
                <span>{item.name}</span>
              </NavLink>
            ) : (
              <>
                <div className="sidebar-heading">
                  <span>{item.icon}</span>
                  <span>{item.name}</span>
                </div>

                {item.children.map((child) => (
                  <NavLink
                    key={child.path}
                    to={child.path}
                    end
                    className={({ isActive }) =>
                      isActive
                        ? "sidebar-sublink active"
                        : "sidebar-sublink"
                    }
                  >
                    {child.name}
                  </NavLink>
                ))}
              </>
            )}

          </div>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
