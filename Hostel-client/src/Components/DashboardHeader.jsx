import React from "react";

const DashboardHeader = ({ isStudent }) => {
  return (
    <section>
      <h1 className="text-2xl md:text-3xl font-bold">
        Hostel Management Dashboard
      </h1>

      <p className="text-slate-400 mt-1">
        {isStudent
          ? "View your hostel information, complaints and invoices."
          : "Manage rooms, residents, invoices and hostel operations."}
      </p>
    </section>
  );
};

export default DashboardHeader;