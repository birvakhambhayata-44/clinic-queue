import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

const adminMenuItems = [
  { name: "Dashboard", path: "/admin", icon: "▦", end: true },
  { name: "Doctors", icon: "✚", children: [
    { name: "All Doctors", path: "/admin/doctors" },
    { name: "Add Doctor", path: "/admin/doctors/add" },
  ] },
  { name: "Clinics", icon: "⌂", children: [
    { name: "All Clinics", path: "/admin/clinics" },
    { name: "Add Clinic", path: "/admin/clinics/add" },
  ] },
  { name: "Schedules", icon: "▣", children: [
    { name: "All Schedules", path: "/admin/schedules" },
    { name: "Add Schedule", path: "/admin/schedules/add" },
  ] },
  { name: "Receptionists", icon: "♙", children: [
    { name: "All Receptionists", path: "/admin/receptionists" },
    { name: "Add Receptionist", path: "/admin/receptionists/add" },
  ] },
  { name: "Patients", path: "/admin/patients", icon: "♧" },
  { name: "Appointments", path: "/admin/appointments", icon: "▤" },
  { name: "Queue Tokens", path: "/admin/tokens", icon: "#" },
  { name: "Payments", path: "/admin/payments", icon: "$" },
  { name: "Reports", icon: "▥", children: [
    { name: "Overview", path: "/admin/reports" },
    { name: "Appointments", path: "/admin/reports/appointments" },
    { name: "Doctors", path: "/admin/reports/doctors" },
    { name: "Payments", path: "/admin/reports/payments" },
  ] },
];

const receptionistMenuItems = [
  { name: "Dashboard", path: "/receptionist/dashboard", icon: "▦", end: true },
  { name: "Patients", icon: "♧", children: [
    { name: "Patient List", path: "/receptionist/patients" },
    { name: "Register Patient", path: "/receptionist/patients/add" },
  ] },
  { name: "Appointments", icon: "▤", children: [
    { name: "Appointment List", path: "/receptionist/appointments" },
    { name: "Book Appointment", path: "/receptionist/appointments/book" },
  ] },
  { name: "Tokens", icon: "#", children: [
    { name: "Token List", path: "/receptionist/tokens" },
    { name: "Generate Token", path: "/receptionist/tokens/generate" },
    { name: "Queue Management", path: "/receptionist/queue" },
  ] },
  { name: "Payments", icon: "$", children: [
    { name: "Payment History", path: "/receptionist/payments" },
    { name: "Collect Payment", path: "/receptionist/payments/collect" },
  ] },
];

const patientMenuItems = [
  { name: "Dashboard", path: "/patient/dashboard", icon: "▦", end: true },
  { name: "Doctors", path: "/patient/doctors", icon: "✚" },
  { name: "Appointments", icon: "▤", children: [
    { name: "My Appointments", path: "/patient/appointments" },
    { name: "Book Appointment", path: "/patient/appointments/book" },
  ] },
  { name: "Queue", icon: "#", children: [
    { name: "My Token", path: "/patient/tokens" },
    { name: "Queue Tracking", path: "/patient/tokens/queue" },
  ] },
  { name: "Payments", path: "/patient/payments", icon: "$" },
];
const doctorMenuItems = [
  { name: "Dashboard", path: "/doctor/dashboard", icon: "D", end: true },
  { name: "My Schedule", path: "/doctor/schedule", icon: "S" },
  { name: "Queue", icon: "#", children: [
    { name: "My Queue", path: "/doctor/queue" },
    { name: "Call Next Patient", path: "/doctor/queue/call-next" },
  ] },
  { name: "Appointment History", path: "/doctor/appointments", icon: "A" },
];
const Sidebar = ({ role = "admin", isOpen = false, onClose = () => {} }) => {
  const { pathname } = useLocation();
  const isReceptionist = role === "receptionist";
  const isPatient = role === "patient";
  const isDoctor = role === "doctor";
  const basePath = `/${role}`;
  const menuItems = isReceptionist
    ? receptionistMenuItems
    : isPatient
      ? patientMenuItems
      : isDoctor
        ? doctorMenuItems
        : adminMenuItems;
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
  const closeAfterNavigate = () => onClose();

  return (
    <aside className={`sidebar ${isReceptionist ? "receptionist-sidebar" : isPatient ? "patient-sidebar" : isDoctor ? "doctor-sidebar" : "admin-sidebar"}${isOpen ? " is-open" : ""}`}>
      <div className="sidebar-brand">
        <span className="sidebar-brand-mark" aria-hidden="true">C</span>
        <div>
          <strong>Clinic Queue</strong>
          <span>{isReceptionist ? "RECEPTION DESK" : isPatient ? "PATIENT PORTAL" : isDoctor ? "DOCTOR WORKSPACE" : "ADMIN PANEL"}</span>
        </div>
      </div>

      <nav className="sidebar-menu" aria-label={`${role} navigation`}>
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
                  onClick={closeAfterNavigate}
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
                          onClick={closeAfterNavigate}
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
          to={`${basePath}/profile`}
          onClick={closeAfterNavigate}
          className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
        >
          <span className="sidebar-icon" aria-hidden="true">◎</span>
          <span>My Profile</span>
        </NavLink>
        <NavLink
          to={`${basePath}/change-password`}
          onClick={closeAfterNavigate}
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
