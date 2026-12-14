import React, { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";

import useDashboard from "../hooks/useDashboard";
import Navbar from "../Components/Navbar";
import Sidebar from "../Components/Sidebar";
import StudentDashboard from "../Components/StudentDashboard";
import StaffDashboard from "../Components/StaffDashboard";
import DashboardStats from "../Components/DashboardStats";
import FinancialOverview from "../Components/FinancialOverview";
import Reports from "../Components/Reports";
import AddRoomModal from "../Components/AddRoomModal";
import RoomDirectory from "../Components/RoomDirectory";
import CheckInForm from "../Components/CheckInForm";
import CheckOutForm from "../Components/CheckOutForm";
import MaintenanceSection from "../Components/MaintenanceSection";
import InvoiceSection from "../Components/InvoiceSection";
import CreateInvoiceModal from "../Components/CreateInvoiceModal";

import {
  Users,
  UserCog,
  UserRound,
  BedDouble,
  Wrench,
  Receipt,
  BarChart3,
} from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();
  const { username, section = "dashboard" } = useParams();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const {
    user,
    rooms = [],
    invoices = [],
    complaints = [],
    staff = [],
    loading,
    handleLogout,

    checkInRoom,
    setCheckInRoom,
    checkInEmail,
    setCheckInEmail,
    checkOutEmail,
    setCheckOutEmail,

    isAdmin,
    isStaff,
    isStudent,

    totalRooms,
    totalBeds,
    occupiedBeds,
    occupancyRate,
    paidRevenue,
    outstandingAmount,
    activeComplaints,

    studentRoomNumber,
    hasRoom,

    fetchRooms,
    fetchInvoices,
    fetchStudents,
    fetchComplaints,

    handleDeleteRoom,
    handleCheckIn,
    handleCheckOut,
    handlePayInvoice,
    handleAssignStaff,
    handleComplaintStatusChange,
    handleComplaintPriorityChange,
  } = useDashboard();

  const role = user?.role?.toString().trim().toLowerCase();

  const name =
    user?.username?.toString().trim().toLowerCase().replace(/\s+/g, "-") ||
    user?.name?.toString().trim().toLowerCase().replace(/\s+/g, "-") ||
    "";

  const expectedUsername =
    role === "admin"
      ? "hostel-admin"
      : role === "staff"
        ? `hostel-staff-${name}`
        : `hostel-student-${name}`;

  const allowedSections =
    role === "admin"
      ? [
          "dashboard",
          "rooms",
          "residents",
          "maintenance",
          "invoices",
          "reports",
        ]
      : role === "staff"
        ? ["dashboard", "maintenance"]
        : ["dashboard", "room", "maintenance", "invoices"];

  // =========================
  // ROUTE VALIDATION
  // =========================

  useEffect(() => {
    if (loading || !user) return;

    if (username !== expectedUsername) {
      navigate(`/${expectedUsername}/dashboard`, { replace: true });
      return;
    }

    if (!allowedSections.includes(section)) {
      navigate(`/${expectedUsername}/dashboard`, { replace: true });
    }
  }, [
    loading,
    user,
    username,
    section,
    expectedUsername,
    role,
    isAdmin,
    isStaff,
    isStudent,
    navigate,
  ]);

  // =========================
  // PAGE TITLE
  // =========================

  useEffect(() => {
    document.title =
      section === "maintenance"
        ? "Maintenance | Hostel Management"
        : section === "invoices"
          ? "Invoices | Hostel Management"
          : section === "rooms"
            ? "Rooms | Hostel Management"
            : section === "residents"
              ? "Residents | Hostel Management"
              : section === "reports"
                ? "Reports | Hostel Management"
                : isAdmin
                  ? "Admin Dashboard | Hostel Management"
                  : isStaff
                    ? "Staff Dashboard | Hostel Management"
                    : "Student Dashboard | Hostel Management";

    return () => {
      document.title = "Hostel Management";
    };
  }, [section, isAdmin, isStaff]);

  // =========================
  // PAGE TITLE
  // =========================

  const getTitle = () => {
    if (section === "rooms") return "Room Management";
    if (section === "residents") return "Resident Operations";
    if (section === "maintenance") return "Maintenance";
    if (section === "invoices") return "Invoices";
    if (section === "reports") return "Reports";
    if (section === "room") return "My Room";

    return isAdmin
      ? "Admin Dashboard"
      : isStaff
        ? "Staff Dashboard"
        : "Student Dashboard";
  };

  // =========================
  // HEADER ICON
  // =========================

  const getHeaderIcon = () => {
    if (section === "room") {
      return <BedDouble className="text-indigo-400" size={23} />;
    }

    if (section === "maintenance") {
      return <Wrench className="text-indigo-400" size={23} />;
    }

    if (section === "invoices") {
      return <Receipt className="text-indigo-400" size={23} />;
    }

    if (section === "reports") {
      return <BarChart3 className="text-indigo-400" size={23} />;
    }

    if (isAdmin) {
      return <Users className="text-indigo-400" size={23} />;
    }

    if (isStaff) {
      return <UserCog className="text-indigo-400" size={23} />;
    }

    return <UserRound className="text-indigo-400" size={23} />;
  };

  // =========================
  // HEADER
  // =========================

  const renderHeader = () => (
    <section className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-xl bg-indigo-500/10 flex items-center justify-center">
          {getHeaderIcon()}
        </div>

        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{getTitle()}</h1>

          <p className="text-sm text-slate-400 mt-1">
            Welcome back, {user?.name || user?.email || "User"}.
          </p>
        </div>
      </div>
    </section>
  );

  // =========================
  // STUDENT ROOM
  // =========================

  const renderStudentRoom = () => (
    <section className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
      {hasRoom ? (
        <div className="bg-slate-700 rounded-xl p-5">
          <p className="text-sm text-slate-400">Room Number</p>

          <p className="text-3xl font-bold text-indigo-400 mt-1">
            {studentRoomNumber}
          </p>

          <p className="text-sm text-emerald-400 mt-2">Room Allocated</p>
        </div>
      ) : (
        <div className="bg-slate-700 rounded-xl p-5">
          <p className="font-semibold">Room Not Allocated</p>

          <p className="text-sm text-slate-400 mt-2">
            You have not been assigned a room yet. Please contact hostel
            administration.
          </p>
        </div>
      )}
    </section>
  );

  // =========================
  // STUDENT MAINTENANCE
  // =========================

  const renderStudentMaintenance = () => (
    <MaintenanceSection
      complaints={complaints}
      staff={[]}
      canAssignComplaints={false}
      canUpdateStatus={false}
      isStudent={true}
      hasRoom={hasRoom}
      onComplaintCreated={fetchComplaints}
    />
  );

  // =========================
  // STAFF MAINTENANCE
  // =========================

  const renderStaffMaintenance = () => (
    <MaintenanceSection
      complaints={complaints}
      staff={[]}
      canAssignComplaints={false}
      canUpdateStatus={true}
      onStatusChange={handleComplaintStatusChange}
      onPriorityChange={handleComplaintPriorityChange}
      onAssignStaff={undefined}
    />
  );

  // =========================
  // ADMIN MAINTENANCE
  // =========================

  const renderAdminMaintenance = () => (
    <MaintenanceSection
      complaints={complaints}
      staff={staff}
      canAssignComplaints={true}
      canUpdateStatus={false}
      onPriorityChange={handleComplaintPriorityChange}
      onAssignStaff={handleAssignStaff}
    />
  );

  // =========================
  // ADMIN ROOMS
  // =========================

  const renderRooms = () => (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <AddRoomModal onRoomAdded={fetchRooms} />

      <RoomDirectory
        rooms={rooms}
        canManageRooms={true}
        onDeleteRoom={handleDeleteRoom}
      />
    </div>
  );

  // =========================
  // ADMIN RESIDENTS
  // =========================

  const renderResidents = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <CheckInForm
        rooms={rooms}
        checkInRoom={checkInRoom}
        setCheckInRoom={setCheckInRoom}
        checkInEmail={checkInEmail}
        setCheckInEmail={setCheckInEmail}
        onSubmit={handleCheckIn}
      />

      <CheckOutForm
        checkOutEmail={checkOutEmail}
        setCheckOutEmail={setCheckOutEmail}
        onSubmit={handleCheckOut}
      />
    </div>
  );

  // =========================
  // INVOICES
  // =========================

  const renderInvoices = () => (
    <>
      {isAdmin && (
        <CreateInvoiceModal
          onInvoiceCreated={async () => {
            await fetchInvoices();
            await fetchStudents();
          }}
        />
      )}

      <InvoiceSection
        invoices={invoices}
        user={user}
        onPayInvoice={isStudent ? handlePayInvoice : undefined}
        onInvoiceUpdated={fetchInvoices}
      />
    </>
  );

  // =========================
  // REPORTS
  // =========================

  const renderReports = () => (
    <Reports
      paidRevenue={paidRevenue}
      outstandingAmount={outstandingAmount}
      occupiedBeds={occupiedBeds}
      totalBeds={totalBeds}
      invoices={invoices}
    />
  );

  // =========================
  // PAGE CONTENT
  // =========================

  const renderContent = () => {
    // =========================
    // DASHBOARD
    // =========================

    if (section === "dashboard") {
      // ADMIN DASHBOARD

      if (isAdmin) {
        return (
          <>
            <DashboardStats
              totalRooms={totalRooms}
              activeComplaints={activeComplaints}
              occupiedBeds={occupiedBeds}
              totalBeds={totalBeds}
              invoiceCount={invoices.length}
            />

            <FinancialOverview
              paidRevenue={paidRevenue}
              outstandingAmount={outstandingAmount}
              occupancyRate={occupancyRate}
            />
          </>
        );
      }

      // STAFF DASHBOARD

      if (isStaff) {
        return (
          <StaffDashboard
            user={user}
            complaints={complaints}
            activeComplaints={activeComplaints}
            canAssignComplaints={false}
            canUpdateStatus={true}
            handleComplaintStatusChange={handleComplaintStatusChange}
            handleComplaintPriorityChange={handleComplaintPriorityChange}
          />
        );
      }

      // STUDENT DASHBOARD

      return (
        <StudentDashboard
          user={user}
          complaints={complaints}
          activeComplaints={activeComplaints}
        />
      );
    }

    // =========================
    // STUDENT ROOM
    // =========================

    if (section === "room" && isStudent) {
      return renderStudentRoom();
    }

    // =========================
    // ADMIN ROOMS
    // =========================

    if (section === "rooms" && isAdmin) {
      return renderRooms();
    }

    // =========================
    // ADMIN RESIDENTS
    // =========================

    if (section === "residents" && isAdmin) {
      return renderResidents();
    }

    // =========================
    // MAINTENANCE
    // =========================

    if (section === "maintenance") {
      // ADMIN

      if (isAdmin) {
        return renderAdminMaintenance();
      }

      // STAFF

      if (isStaff) {
        return renderStaffMaintenance();
      }

      // STUDENT

      return renderStudentMaintenance();
    }

    // =========================
    // INVOICES
    // =========================

    if (section === "invoices") {
      return isAdmin || isStudent ? renderInvoices() : null;
    }

    // =========================
    // REPORTS
    // =========================

    if (section === "reports" && isAdmin) {
      return renderReports();
    }

    return null;
  };

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="h-10 w-10 border-4 border-slate-700 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />

          <p className="text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // =========================
  // NOT LOGGED IN
  // =========================

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // =========================
  // INVALID USERNAME
  // =========================

  if (username !== expectedUsername) {
    return <Navigate to={`/${expectedUsername}/dashboard`} replace />;
  }

  // =========================
  // MAIN LAYOUT
  // =========================

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <Navbar user={user} onLogout={handleLogout} />

      <div className="relative min-h-[calc(100vh-81px)]">
        <Sidebar
          user={user}
          activeSection={section}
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
          <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
            {renderHeader()}
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
