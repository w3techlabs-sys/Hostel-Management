import React from "react";
import { UserRound, Wrench, AlertCircle } from "lucide-react";

import EmergencyContact from "./EmergencyContact";

const StudentDashboard = ({ user, complaints = [], activeComplaints = 0 }) => {
  const totalComplaints = complaints.length;

  return (
    <div className="space-y-6">
      {/* =========================
          STUDENT OVERVIEW
      ========================== */}

      <section className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
            <UserRound className="text-blue-400" size={20} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Student Overview
            </h2>

            <p className="text-sm text-slate-400">
              Your hostel account overview.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* STUDENT NAME */}

          <div className="bg-slate-700 rounded-xl p-4">
            <p className="text-xs text-slate-400">Student Name</p>

            <p className="font-semibold text-white mt-1">
              {user?.name || "Student"}
            </p>
          </div>

          {/* EMAIL */}

          <div className="bg-slate-700 rounded-xl p-4">
            <p className="text-xs text-slate-400">Email</p>

            <p className="font-semibold text-white mt-1 break-all">
              {user?.email || "-"}
            </p>
          </div>
        </div>
      </section>

      {/* =========================
          COMPLAINT STATISTICS
      ========================== */}

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* ACTIVE COMPLAINTS */}

        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Active Complaints</p>

              <p className="text-3xl font-bold text-white mt-2">
                {activeComplaints}
              </p>

              <p className="text-xs text-slate-500 mt-1">
                Pending or in progress
              </p>
            </div>

            <div className="h-11 w-11 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <Wrench className="text-amber-400" size={23} />
            </div>
          </div>
        </div>

        {/* TOTAL COMPLAINTS */}

        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Total Complaints</p>

              <p className="text-3xl font-bold text-white mt-2">
                {totalComplaints}
              </p>

              <p className="text-xs text-slate-500 mt-1">
                All maintenance requests
              </p>
            </div>

            <div className="h-11 w-11 rounded-xl bg-indigo-500/10 flex items-center justify-center">
              <AlertCircle className="text-indigo-400" size={23} />
            </div>
          </div>
        </div>
      </section>

      {/* =========================
          EMERGENCY CONTACT
      ========================== */}

      <EmergencyContact user={user} />
    </div>
  );
};

export default StudentDashboard;
