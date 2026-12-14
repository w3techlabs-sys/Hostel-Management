import React from "react";
import { useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  BedDouble,
  Wrench,
  Receipt,
  MessageCircle,
  Users,
  BarChart3,
  X,
  Menu,
} from "lucide-react";

const Sidebar = ({
  user,
  activeSection = "dashboard",
  isOpen = false,
  onToggle,
}) => {
  const navigate = useNavigate();

  const role = user?.role?.toString().trim().toLowerCase() || "student";

  const name =
    user?.username?.toString().trim().toLowerCase().replace(/\s+/g, "-") ||
    user?.name?.toString().trim().toLowerCase().replace(/\s+/g, "-") ||
    "";

  const basePath =
    role === "admin"
      ? "/hostel-admin"
      : role === "staff"
        ? `/hostel-staff-${name}`
        : `/hostel-student-${name}`;

  const menuItems =
    role === "admin"
      ? [
          {
            id: "dashboard",
            label: "Dashboard",
            icon: LayoutDashboard,
          },
          {
            id: "rooms",
            label: "Rooms",
            icon: BedDouble,
          },
          {
            id: "residents",
            label: "Residents",
            icon: Users,
          },
          {
            id: "maintenance",
            label: "Maintenance",
            icon: Wrench,
          },
          {
            id: "invoices",
            label: "Invoices",
            icon: Receipt,
          },
          {
            id: "reports",
            label: "Reports",
            icon: BarChart3,
          },
          {
            id: "messages",
            label: "Messages",
            icon: MessageCircle,
          },
        ]
      : role === "staff"
        ? [
            {
              id: "dashboard",
              label: "Dashboard",
              icon: LayoutDashboard,
            },
            {
              id: "maintenance",
              label: "Maintenance",
              icon: Wrench,
            },
            {
              id: "messages",
              label: "Messages",
              icon: MessageCircle,
            },
          ]
        : [
            {
              id: "dashboard",
              label: "Dashboard",
              icon: LayoutDashboard,
            },
            {
              id: "room",
              label: "My Room",
              icon: BedDouble,
            },
            {
              id: "maintenance",
              label: "Maintenance",
              icon: Wrench,
            },
            {
              id: "invoices",
              label: "Invoices",
              icon: Receipt,
            },
            {
              id: "messages",
              label: "Messages",
              icon: MessageCircle,
            },
          ];

  const handleItemClick = (item) => {
    navigate(`${basePath}/${item.id}`);

    if (onToggle && isOpen) {
      onToggle();
    }
  };

  return (
    <>
      {/* OPEN SIDEBAR BUTTON */}

      {!isOpen && (
        <button
          type="button"
          onClick={onToggle}
          className="fixed left-4 top-[95px] z-50 h-11 w-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-lg transition"
          title="Open sidebar"
          aria-label="Open sidebar"
        >
          <Menu size={22} />
        </button>
      )}

      {/* SIDEBAR */}

      <aside
        className={`
          fixed
          left-0
          top-[81px]
          z-40
          h-[calc(100vh-81px)]
          w-64
          bg-slate-800
          border-r
          border-slate-700
          transition-transform
          duration-300
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* HEADER */}

        <div className="relative px-5 py-6 border-b border-slate-700">
          <p className="text-xs text-slate-500 uppercase tracking-wider">
            Navigation
          </p>

          <p className="text-sm font-semibold text-slate-200 mt-2">
            {role === "admin"
              ? "Admin Workspace"
              : role === "staff"
                ? "Staff Workspace"
                : "Resident Workspace"}
          </p>

          {/* CLOSE BUTTON */}

          <button
            type="button"
            onClick={onToggle}
            className="absolute top-5 right-4 h-9 w-9 rounded-lg bg-slate-700 hover:bg-slate-600 text-white flex items-center justify-center transition"
            title="Close sidebar"
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        {/* MENU */}

        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleItemClick(item)}
                className={`
                  w-full
                  flex
                  items-center
                  gap-4
                  px-4
                  py-3
                  rounded-xl
                  text-sm
                  font-medium
                  transition
                  ${
                    active
                      ? "bg-indigo-600 text-white"
                      : "text-slate-300 hover:bg-slate-700 hover:text-white"
                  }
                `}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
