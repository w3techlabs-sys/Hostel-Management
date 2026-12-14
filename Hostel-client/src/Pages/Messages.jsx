import React, { useState } from "react";
import { Navigate } from "react-router-dom";

import useDashboard from "../hooks/useDashboard";

import Navbar from "../Components/Navbar";
import Sidebar from "../Components/Sidebar";

import AdminMessages from "./AdminMessages";
import StudentMessages from "./StudentMessages";
import StaffMessages from "./StaffMessages";

const Messages = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { handleLogout } = useDashboard();

  let user = null;

  try {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      user = JSON.parse(storedUser);
    }
  } catch (error) {
    console.error("Failed to read stored user:", error);
  }

  const role = user?.role?.toString().trim().toLowerCase();

  if (!user || !role) {
    return <Navigate to="/login" replace />;
  }

  const name =
    user?.username?.toString().trim().toLowerCase().replace(/\s+/g, "-") ||
    user?.name?.toString().trim().toLowerCase().replace(/\s+/g, "-") ||
    "";

  const renderMessages = () => {
    if (role === "admin") {
      return <AdminMessages />;
    }

    if (role === "student") {
      return <StudentMessages />;
    }

    if (role === "staff") {
      return <StaffMessages />;
    }

    return <Navigate to="/login" replace />;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <Navbar user={user} onLogout={handleLogout} />

      <div className="relative min-h-[calc(100vh-81px)]">
        <Sidebar
          user={user}
          activeSection="messages"
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen((previous) => !previous)}
        />

        <main
          className={`
            min-h-[calc(100vh-81px)]
            transition-all
            duration-300
            ${isSidebarOpen ? "ml-64" : "ml-0"}
          `}
        >
          <div className="max-w-7xl mx-auto p-4 md:p-6">
            {renderMessages()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Messages;