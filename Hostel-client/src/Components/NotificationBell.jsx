import React, { useEffect, useState } from "react";
import { Bell, Check, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

const NotificationBell = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // =====================================================
  // GET CURRENT USER
  // =====================================================

  const getCurrentUser = () => {
    try {
      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        return null;
      }

      return JSON.parse(storedUser);
    } catch (error) {
      console.error("Failed to read current user:", error);
      return null;
    }
  };

  // =====================================================
  // GET USERNAME
  // =====================================================

  const getUsername = (user) => {
    if (user?.username) {
      return user.username.toString().trim().toLowerCase().replace(/\s+/g, "-");
    }

    if (user?.name) {
      return user.name.toString().trim().toLowerCase().replace(/\s+/g, "-");
    }

    return "";
  };

  // =====================================================
  // FETCH NOTIFICATIONS
  // =====================================================

  const fetchNotifications = async () => {
    try {
      const response = await API.get("/notifications");

      const data = Array.isArray(response.data) ? response.data : [];

      setNotifications(data);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);

      setNotifications([]);
    }
  };

  // =====================================================
  // INITIAL LOAD + AUTO REFRESH
  // =====================================================

  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(() => {
      fetchNotifications();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // =====================================================
  // UNREAD COUNT
  // =====================================================

  const unreadCount = notifications.filter(
    (notification) => notification.isRead === false,
  ).length;

  // =====================================================
  // MARK ALL AS READ
  // =====================================================

  const markAllAsRead = async () => {
    try {
      setLoading(true);

      await API.put("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        })),
      );

      return true;
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);

      return false;
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // OPEN NOTIFICATION PANEL
  // =====================================================

  const handleBellClick = async () => {
    const user = getCurrentUser();

    if (!user) {
      navigate("/login");
      return;
    }

    setIsOpen((previous) => !previous);

    if (unreadCount > 0) {
      await markAllAsRead();
    }
  };

  // =====================================================
  // HANDLE NOTIFICATION CLICK
  // =====================================================

  const handleNotificationClick = async (notification) => {
    try {
      const user = getCurrentUser();

      if (!user) {
        setIsOpen(false);
        navigate("/login");
        return;
      }

      if (unreadCount > 0) {
        await markAllAsRead();
      }

      setIsOpen(false);

      const username = getUsername(user);

      if (!username) {
        navigate("/login");
        return;
      }

      const role = user?.role?.toString().trim().toLowerCase();

      // =================================================
      // MESSAGE NOTIFICATIONS
      // =================================================

      if (
        notification.type === "message" ||
        notification.type === "emergency" ||
        notification.type === "check-out-request"
      ) {
        // =================================================
        // ADMIN
        // =================================================

        if (role === "admin") {
          const senderId = notification.sender?._id || notification.sender;

          if (senderId) {
            navigate(`/${username}/messages?userId=${senderId}`);
          } else {
            navigate(`/${username}/messages`);
          }

          return;
        }

        // =================================================
        // STUDENT
        // =================================================

        if (role === "student") {
          const senderId = notification.sender?._id || notification.sender;

          if (senderId) {
            navigate(`/${username}/messages?userId=${senderId}`);
          } else {
            navigate(`/${username}/messages`);
          }

          return;
        }

        // =================================================
        // STAFF
        // =================================================

        if (role === "staff") {
          const senderId = notification.sender?._id || notification.sender;

          if (senderId) {
            navigate(`/${username}/messages?userId=${senderId}`);
          } else {
            navigate(`/${username}/messages`);
          }

          return;
        }
      }

      // =================================================
      // OTHER NOTIFICATIONS
      // =================================================

      navigate(`/${username}/dashboard`);
    } catch (error) {
      console.error("Notification click error:", error);
    }
  };

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (date) => {
    if (!date) {
      return "";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="relative">
      {/* NOTIFICATION BUTTON */}

      <button
        type="button"
        onClick={handleBellClick}
        className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 transition"
        aria-label="Notifications"
        title="Notifications"
      >
        <Bell size={21} className="text-white" />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* NOTIFICATION PANEL */}

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/30 md:hidden"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute right-0 top-14 z-50 w-[350px] max-w-[calc(100vw-2rem)] bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
            {/* HEADER */}

            <div className="flex items-center justify-between px-4 py-4 border-b border-slate-700">
              <div>
                <h3 className="text-white font-semibold">Notifications</h3>

                <p className="text-xs text-slate-400 mt-1">
                  {unreadCount === 0
                    ? "No unread notifications"
                    : `${unreadCount} unread notification${
                        unreadCount > 1 ? "s" : ""
                      }`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white transition"
                aria-label="Close notifications"
              >
                <X size={20} />
              </button>
            </div>

            {/* MARK ALL */}

            {unreadCount > 0 && (
              <div className="px-4 py-2 border-b border-slate-700">
                <button
                  type="button"
                  disabled={loading}
                  onClick={markAllAsRead}
                  className="text-sm text-indigo-400 hover:text-indigo-300 disabled:opacity-50"
                >
                  <span className="inline-flex items-center gap-1">
                    <Check size={15} />
                    {loading ? "Marking..." : "Mark all as read"}
                  </span>
                </button>
              </div>
            )}

            {/* LIST */}

            <div className="max-h-[420px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <Bell size={30} className="mx-auto text-slate-600 mb-3" />

                  <p className="text-slate-300 font-medium">No notifications</p>

                  <p className="text-sm text-slate-500 mt-1">
                    You're all caught up.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <button
                    type="button"
                    key={notification._id}
                    onClick={() => handleNotificationClick(notification)}
                    className={`w-full text-left px-4 py-4 border-b border-slate-700 last:border-b-0 transition hover:bg-slate-700 ${
                      notification.isRead ? "bg-slate-800" : "bg-slate-700"
                    }`}
                  >
                    <div className="flex gap-3">
                      <div
                        className={`mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                          notification.isRead ? "bg-slate-600" : "bg-indigo-400"
                        }`}
                      />

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white">
                          {notification.title || "Notification"}
                        </p>

                        <p className="text-sm text-slate-400 mt-1 break-words">
                          {notification.message ||
                            notification.description ||
                            ""}
                        </p>

                        {notification.createdAt && (
                          <p className="text-xs text-slate-500 mt-2">
                            {formatDate(notification.createdAt)}
                          </p>
                        )}

                        {(notification.type === "message" ||
                          notification.type === "emergency" ||
                          notification.type === "check-out-request") && (
                          <p className="text-xs text-indigo-400 mt-2 font-medium">
                            Click to open this conversation →
                          </p>
                        )}

                        {!notification.isRead && (
                          <p className="text-xs text-slate-500 mt-1">
                            New notification
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;
