import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

const menuItems = [
  { name: "Dashboard", path: "/admin", icon: "▦", end: true },
  {
    name: "Doctors", icon: "✚", children: [
      { name: "All Doctors", path: "/admin/doctors" },
      { name: "Add Doctor", path: "/admin/doctors/add" },
    ],
  },
  {
    name: "Clinics", icon: "⌂", children: [
      { name: "All Clinics", path: "/admin/clinics" },
      { name: "Add Clinic", path: "/admin/clinics/add" },
    ],
  },
  {
    name: "Schedules", icon: "▣", children: [
      { name: "All Schedules", path: "/admin/schedules" },
      { name: "Add Schedule", path: "/admin/schedules/add" },
    ],
  },
  {
    name: "Receptionists", icon: "♙", children: [
      { name: "All Receptionists", path: "/admin/receptionists" },
      { name: "Add Receptionist", path: "/admin/receptionists/add" },
    ],
  },
  { name: "Patients", path: "/admin/patients", icon: "♧" },
  { name: "Appointments", path: "/admin/appointments", icon: "▤" },
  { name: "Queue Tokens", path: "/admin/tokens", icon: "#" },
  { name: "Payments", path: "/admin/payments", icon: "$" },
  {
    name: "Reports", icon: "▥", children: [
      { name: "Overview", path: "/admin/reports" },
      { name: "Appointments", path: "/admin/reports/appointments" },
      { name: "Doctors", path: "/admin/reports/doctors" },
      { name: "Payments", path: "/admin/reports/payments" },
    ],
  },
];

const Sidebar = () => {
  const { pathname } = useLocation();
  const [openGroups, setOpenGroups] = useState(() =>
    Object.fromEntries(
      menuItems
        .filter((item) => item.children?.some((child) => pathname === child.path || pathname.startsWith(`${child.path}/`)))
        .map((item) => [item.name, true])
    )
  );

  const toggleGroup = (name) => {
    setOpenGroups((current) => ({ ...current, [name]: !current[name] }));
  };

  return (
    <aside className="sidebar admin-sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-brand-mark" aria-hidden="true">C</span>
        <div>
          <strong>Clinic Queue</strong>
          <span>ADMIN PANEL</span>
        </div>
      </div>

      <nav className="sidebar-menu" aria-label="Admin navigation">
        <p className="sidebar-caption">WORKSPACE</p>
        {menuItems.map((item) => {
          const expanded = Boolean(openGroups[item.name]);
          const groupActive = item.children?.some(
            (child) => pathname === child.path || pathname.startsWith(`${child.path}/`)
          );

          return (
            <div key={item.name} className="sidebar-group">
              {item.path ? (
                <NavLink
                  to={item.path}
                  end={item.end}
                  className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
                >
                  <span className="sidebar-icon" aria-hidden="true">{item.icon}</span>
                  <span>{item.name}</span>
                </NavLink>
              ) : (
                <>
                  <button
                    type="button"
                    className={`sidebar-heading${groupActive ? " active" : ""}`}
                    aria-expanded={expanded}
                    onClick={() => toggleGroup(item.name)}
                  >
                    <span className="sidebar-icon" aria-hidden="true">{item.icon}</span>
                    <span>{item.name}</span>
                    <span className={`sidebar-chevron${expanded ? " expanded" : ""}`} aria-hidden="true">⌄</span>
                  </button>
                  {expanded && (
                    <div className="sidebar-submenu">
                      {item.children.map((child) => (
                        <NavLink
                          key={child.path}
                          to={child.path}
                          end
                          className={({ isActive }) => `sidebar-sublink${isActive ? " active" : ""}`}
                        >
                          {child.name}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}

        <p className="sidebar-caption sidebar-caption-account">ACCOUNT</p>
        <NavLink
          to="/admin/profile"
          className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
        >
          <span className="sidebar-icon" aria-hidden="true">◎</span>
          <span>My Profile</span>
        </NavLink>
        <NavLink
          to="/admin/change-password"
          className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
        >
          <span className="sidebar-icon" aria-hidden="true">⌑</span>
          <span>Change Password</span>
        </NavLink>
      </nav>
    </aside>
  );
};

export default Sidebar;
