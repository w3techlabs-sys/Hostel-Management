import React from "react";
import { LogOut } from "lucide-react";
import NotificationBell from "./NotificationBell";

const Navbar = ({ user, onLogout }) => {
  return (
    <nav className="bg-slate-800 border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-lg md:text-xl font-bold text-white">
              Hostel Management
            </h1>

            <p className="text-xs text-slate-400 hidden sm:block">
              Management System
            </p>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />

            {user && (
              <div className="hidden sm:block text-right">
                <p className="text-sm font-semibold text-white">
                  {user.name || "User"}
                </p>

                <p className="text-xs text-emerald-400 capitalize">
                  {user.role || "student"}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={onLogout}
              className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white px-3 py-2 rounded-lg text-sm font-medium transition"
              title="Logout"
            >
              <LogOut size={17} />

              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
