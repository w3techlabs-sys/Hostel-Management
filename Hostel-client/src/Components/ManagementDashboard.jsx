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

const ManagementDashboard = ({
  isAdmin,
  isStudent,
  rooms,
  invoices,
  complaints,
  staff,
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
  handleDeleteRoom,
  handleCheckIn,
  handleCheckOut,
  handleComplaintStatusChange,
  handleComplaintPriorityChange,
  handleAssignStaff,
  fetchRooms,
  handlePayInvoice,
  user,
}) => {
  const canManage = isAdmin || user?.role === "staff";

  return (
    <>
      {canManage && (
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

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <AddRoomModal onRoomAdded={fetchRooms} />

            <RoomDirectory
              rooms={rooms}
              canManageRooms={isAdmin}
              onDeleteRoom={handleDeleteRoom}
            />
          </div>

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

          <RoomAllocation
            rooms={rooms}
            onUpdated={fetchRooms}
          />

          <MaintenanceSection
            complaints={complaints}
            staff={staff}
            canManageComplaints={canManage}
            onStatusChange={handleComplaintStatusChange}
            onPriorityChange={handleComplaintPriorityChange}
            onAssignStaff={handleAssignStaff}
          />

          <InvoiceSection
            invoices={invoices}
            user={user}
          />

          <Reports
            paidRevenue={paidRevenue}
            outstandingAmount={outstandingAmount}
            occupiedBeds={occupiedBeds}
            totalBeds={totalBeds}
            invoices={invoices}
          />
        </>
      )}

      {isStudent && (
        <InvoiceSection
          invoices={invoices}
          user={user}
          onPayInvoice={handlePayInvoice}
        />
      )}
    </>
  );
};

export default ManagementDashboard;