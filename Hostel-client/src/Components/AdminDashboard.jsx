import React from "react";

import DashboardStats from "./DashboardStats";
import FinancialOverview from "./FinancialOverview";
import Reports from "./Reports";
import AddRoomModal from "./AddRoomModal";
import RoomDirectory from "./RoomDirectory";
import CheckInForm from "./CheckInForm";
import CheckOutForm from "./CheckOutForm";
import RoomAllocation from "./RoomAllocation";
import MaintenanceSection from "./MaintenanceSection";
import InvoiceSection from "./InvoiceSection";
import CreateInvoiceModal from "./CreateInvoiceModal";

const AdminDashboard = ({
  section,
  rooms = [],
  invoices = [],
  complaints = [],
  staff = [],

  totalRooms,
  totalBeds,
  occupiedBeds,
  occupancyRate,
  paidRevenue,
  outstandingAmount,
  activeComplaints,

  checkInRoom,
  setCheckInRoom,
  checkInEmail,
  setCheckInEmail,
  checkOutEmail,
  setCheckOutEmail,

  fetchRooms,
  fetchInvoices,
  fetchStudents,

  handleDeleteRoom,
  handleCheckIn,
  handleCheckOut,
  handlePayInvoice,
  handleAssignStaff,
  handleComplaintPriorityChange,
}) => {
  const renderRooms = () => (
    <>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <AddRoomModal onRoomAdded={fetchRooms} />

        <RoomDirectory
          rooms={rooms}
          canManageRooms={true}
          onDeleteRoom={handleDeleteRoom}
        />
      </div>

      <RoomAllocation rooms={rooms} onUpdated={fetchRooms} />
    </>
  );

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

  const renderMaintenance = () => (
    <MaintenanceSection
      complaints={complaints}
      staff={staff}
      canAssignComplaints={true}
      canUpdateStatus={false}
      onPriorityChange={handleComplaintPriorityChange}
      onAssignStaff={handleAssignStaff}
    />
  );

  const renderInvoices = () => (
    <>
      <CreateInvoiceModal
        onInvoiceCreated={async () => {
          await fetchInvoices();
          await fetchStudents();
        }}
      />

      <InvoiceSection
        invoices={invoices}
        user={null}
        onPayInvoice={undefined}
        onInvoiceUpdated={fetchInvoices}
      />
    </>
  );

  const renderReports = () => (
    <Reports
      paidRevenue={paidRevenue}
      outstandingAmount={outstandingAmount}
      occupiedBeds={occupiedBeds}
      totalBeds={totalBeds}
      invoices={invoices}
    />
  );

  if (section === "dashboard") {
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

  if (section === "rooms") {
    return renderRooms();
  }

  if (section === "residents") {
    return renderResidents();
  }

  if (section === "maintenance") {
    return renderMaintenance();
  }

  if (section === "invoices") {
    return renderInvoices();
  }

  if (section === "reports") {
    return renderReports();
  }

  return null;
};

export default AdminDashboard;