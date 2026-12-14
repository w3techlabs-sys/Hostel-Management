import React from "react";
import {
  ClipboardList,
  Clock3,
  CheckCircle2,
  UserRound,
  MessageCircle,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const StaffDashboard = ({
  user,
  complaints = [],
  activeComplaints = 0,
  resolvedComplaints = 0,
}) => {
  const navigate = useNavigate();

  const resolvedCount =
    resolvedComplaints ||
    complaints.filter(
      (item) => item?.status?.toString().trim().toLowerCase() === "resolved",
    ).length;

  const openMessages = () => {
    const username = getDashboardUsername(user);

    if (username) {
      navigate(`/${username}/messages`);
    }
  };

  return (
    <>
      {/* STAFF OVERVIEW */}

      <section className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
            <UserRound className="text-blue-400" size={20} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">Staff Overview</h2>

            <p className="text-sm text-slate-400">
              Your hostel maintenance workspace.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-700 rounded-xl p-4">
            <p className="text-xs text-slate-400">Staff Name</p>

            <p className="font-semibold text-white mt-1">
              {user?.name || "Staff Member"}
            </p>
          </div>

          <div className="bg-slate-700 rounded-xl p-4">
            <p className="text-xs text-slate-400">Email</p>

            <p className="font-semibold text-white mt-1 break-all">
              {user?.email || "-"}
            </p>
          </div>
        </div>
      </section>

      {/* STAFF COMPLAINT STATS */}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Assigned Complaints</p>

              <p className="text-3xl font-bold text-white mt-2">
                {complaints.length}
              </p>

              <p className="text-xs text-slate-500 mt-1">
                Complaints assigned to you
              </p>
            </div>

            <div className="h-11 w-11 rounded-xl bg-orange-500/10 flex items-center justify-center">
              <ClipboardList className="text-orange-400" size={23} />
            </div>
          </div>
        </div>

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
              <Clock3 className="text-amber-400" size={23} />
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Resolved Complaints</p>

              <p className="text-3xl font-bold text-white mt-2">
                {resolvedCount}
              </p>

              <p className="text-xs text-slate-500 mt-1">
                Successfully resolved
              </p>
            </div>

            <div className="h-11 w-11 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <CheckCircle2 className="text-emerald-400" size={23} />
            </div>
          </div>
        </div>
      </section>

      {/* CHAT WITH ADMIN */}

      <section className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
        <button
          type="button"
          onClick={openMessages}
          className="w-full text-left"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                <MessageCircle className="text-indigo-400" size={22} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Chat with Admin
                </h2>

                <p className="text-sm text-slate-400 mt-1">
                  View messages and communicate with hostel administration.
                </p>
              </div>
            </div>

            <ChevronRight className="text-slate-400 flex-shrink-0" size={22} />
          </div>
        </button>
      </section>
    </>
  );
};

const getDashboardUsername = (user) => {
  const name =
    user?.username?.toString().trim().toLowerCase().replace(/\s+/g, "-") ||
    user?.name?.toString().trim().toLowerCase().replace(/\s+/g, "-") ||
    "";

  const role = user?.role?.toString().trim().toLowerCase() || "";

  if (!name) return "";

  if (role === "staff") {
    return `hostel-staff-${name}`;
  }

  if (role === "student") {
    return `hostel-student-${name}`;
  }

  if (role === "admin") {
    return `hostel-admin-${name}`;
  }

  return name;
};

export default StaffDashboard;
