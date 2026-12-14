import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Login from "./Pages/Login";
import ForgotPassword from "./Pages/ForgotPassword";
import Register from "./Pages/Register";
import Dashboard from "./Pages/Dashboard";
import Messages from "./Pages/Messages";

const getUser = () => {
  try {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error("Failed to read stored user:", error);
    return null;
  }
};

const getUserBasePath = (user) => {
  const role = user?.role?.toString().trim().toLowerCase();

  const name =
    user?.username?.toString().trim().toLowerCase().replace(/\s+/g, "-") ||
    user?.name?.toString().trim().toLowerCase().replace(/\s+/g, "-") ||
    "";

  if (role === "admin") {
    return "/hostel-admin";
  }

  if (role === "staff" && name) {
    return `/hostel-staff-${name}`;
  }

  if (role === "student" && name) {
    return `/hostel-student-${name}`;
  }

  return "";
};

const ProtectedRoute = ({ children }) => {
  const location = useLocation();

  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");

  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
};

const LegacyDashboardRedirect = () => {
  const user = getUser();
  const basePath = getUserBasePath(user);

  if (!localStorage.getItem("token") || !user || !basePath) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={`${basePath}/dashboard`} replace />;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* AUTHENTICATION */}

        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/register" element={<Register />} />

        {/* MESSAGES MUST COME BEFORE GENERIC SECTION ROUTE */}

        <Route
          path="/:username/messages"
          element={
            <ProtectedRoute>
              <Messages />
            </ProtectedRoute>
          }
        />

        {/* PROTECTED DASHBOARD / SECTIONS */}

        <Route
          path="/:username/:section"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* OLD DASHBOARD URLs */}

        <Route
          path="/student/dashboard"
          element={<LegacyDashboardRedirect />}
        />

        <Route path="/staff/dashboard" element={<LegacyDashboardRedirect />} />

        <Route path="/admin/dashboard" element={<LegacyDashboardRedirect />} />

        <Route path="/dashboard" element={<LegacyDashboardRedirect />} />

        {/* UNKNOWN URL */}

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
