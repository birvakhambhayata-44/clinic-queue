
import { useState } from "react";
import { Outlet } from "react-router-dom";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function ReceptionistLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleMenuClick = () => {
    setIsSidebarOpen((previous) => !previous);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="dashboard-layout receptionist-layout">

      {/* HEADER */}
      <Header />

      <div className="dashboard-body">

        {/* SIDEBAR */}
        <Sidebar
          role="receptionist"
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
        />

        {isSidebarOpen && (
          <div
            className="sidebar-overlay"
            onClick={closeSidebar}
          />
        )}

        {/* MAIN SECTION */}
        <div className="dashboard-main">

          <Navbar onMenuClick={handleMenuClick} />

          <main className="dashboard-content">
            <Outlet />
          </main>

          <Footer />

        </div>
      </div>
    </div>
  );
}

export default ReceptionistLayout;
