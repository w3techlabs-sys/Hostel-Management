import React, { useState } from "react";
import { Plus, Wrench, X } from "lucide-react";
import API from "../api/axios";
import LoadingSpinner from "./LoadingSpinner";

const MaintenanceSection = ({
  complaints = [],
  staff = [],
  canAssignComplaints = false,
  canUpdateStatus = false,
  onStatusChange,
  onPriorityChange,
  onAssignStaff,
  isStudent = false,
  hasRoom = false,
  onComplaintCreated,
}) => {
  const [actionLoading, setActionLoading] = useState(false);
  const [pendingStatusChange, setPendingStatusChange] = useState(null);

  // =========================
  // STUDENT COMPLAINT FORM
  // =========================

  const [isComplaintFormOpen, setIsComplaintFormOpen] = useState(false);

  const [complaintTitle, setComplaintTitle] = useState("");
  const [complaintCategory, setComplaintCategory] = useState("Electrical");
  const [complaintDescription, setComplaintDescription] = useState("");

  // =========================
  // ASSIGN STAFF
  // =========================

  const handleAssign = async (complaintId, staffId) => {
    if (!staffId || !onAssignStaff) return;

    try {
      setActionLoading(true);

      await onAssignStaff(complaintId, staffId);
    } catch (error) {
      console.error("Assign complaint error:", error);
    } finally {
      setActionLoading(false);
    }
  };

  // =========================
  // STATUS CHANGE
  // =========================

  const handleStatus = (complaintId, currentStatus, newStatus) => {
    if (!complaintId || !newStatus || !onStatusChange) {
      return;
    }

    if (newStatus === currentStatus) {
      return;
    }

    setPendingStatusChange({
      complaintId,
      newStatus,
    });
  };

  const confirmStatusChange = async () => {
    if (
      !pendingStatusChange?.complaintId ||
      !pendingStatusChange?.newStatus ||
      !onStatusChange
    ) {
      return;
    }

    try {
      setActionLoading(true);

      await onStatusChange(
        pendingStatusChange.complaintId,
        pendingStatusChange.newStatus,
      );

      setPendingStatusChange(null);
    } catch (error) {
      console.error("Status change error:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const cancelStatusChange = () => {
    if (actionLoading) return;

    setPendingStatusChange(null);
  };

  // =========================
  // PRIORITY CHANGE
  // =========================

  const handlePriority = async (complaintId, priority) => {
    if (!complaintId || !priority || !onPriorityChange) {
      return;
    }

    try {
      setActionLoading(true);

      await onPriorityChange(complaintId, priority);
    } catch (error) {
      console.error("Priority change error:", error);
    } finally {
      setActionLoading(false);
    }
  };

  // =========================
  // CREATE STUDENT COMPLAINT
  // =========================

  const handleCreateComplaint = async (e) => {
    e.preventDefault();

    if (!complaintTitle.trim()) {
      alert("Please enter a complaint title.");
      return;
    }

    if (!complaintCategory) {
      alert("Please select a complaint category.");
      return;
    }

    if (!complaintDescription.trim()) {
      alert("Please enter a complaint description.");
      return;
    }

    try {     
      setActionLoading(true);

      const { data } = await API.post("/complaints/create", {
        title: complaintTitle.trim(),
        category: complaintCategory,
        description: complaintDescription.trim(),
      });

      alert(data?.message || "Complaint submitted successfully.");

      setComplaintTitle("");
      setComplaintCategory("Electrical");
      setComplaintDescription("");

      setIsComplaintFormOpen(false);

      if (onComplaintCreated) {
        await onComplaintCreated();
      }
    } catch (error) {
      console.error("Create complaint error:", error);

      alert(
        error.response?.data?.message ||
          "Failed to submit maintenance complaint.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  // =========================
  // STATUS STYLE
  // =========================

  const getStatusStyle = (status) => {
    const normalizedStatus = status?.toString().trim().toLowerCase();

    if (normalizedStatus === "resolved") {
      return "border-emerald-500/50 bg-emerald-500/10 text-emerald-300";
    }

    if (normalizedStatus === "in progress") {
      return "border-amber-500/50 bg-amber-500/10 text-amber-300";
    }

    return "border-slate-500 bg-slate-700 text-slate-200";
  };

  // =========================
  // PRIORITY STYLE
  // =========================

  const getPriorityStyle = (priority) => {
    const normalizedPriority = priority?.toString().trim().toLowerCase();

    if (normalizedPriority === "urgent") {
      return "border-red-500/50 bg-red-500/10 text-red-300";
    }

    if (normalizedPriority === "high") {
      return "border-orange-500/50 bg-orange-500/10 text-orange-300";
    }

    if (normalizedPriority === "medium") {
      return "border-yellow-500/50 bg-yellow-500/10 text-yellow-300";
    }

    return "border-emerald-500/50 bg-emerald-500/10 text-emerald-300";
  };

  return (
    <>
      {/* LOADING */}

      {actionLoading && (
        <LoadingSpinner text="Updating maintenance request..." />
      )}

      {/* MAINTENANCE SECTION */}

      <div
        id="maintenance-section"
        className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-lg"
      >
        {/* HEADER */}

        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Maintenance Requests
              </h2>

              <p className="text-sm text-slate-400 mt-1">
                {canAssignComplaints
                  ? "Track and manage all resident maintenance issues."
                  : canUpdateStatus
                    ? "Manage maintenance requests assigned to you."
                    : "View your maintenance requests."}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* STUDENT RAISE COMPLAINT BUTTON */}

              {isStudent && hasRoom && (
                <button
                  type="button"
                  onClick={() =>
                    setIsComplaintFormOpen((previous) => !previous)
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition"
                >
                  {isComplaintFormOpen ? (
                    <>
                      <X size={17} />
                      Close
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Raise Complaint
                    </>
                  )}
                </button>
              )}

              {/* TOTAL REQUESTS */}

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Total Requests</span>

                <span className="min-w-8 h-8 px-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-sm font-semibold flex items-center justify-center">
                  {complaints.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* STUDENT RAISE COMPLAINT FORM */}

        {isStudent && hasRoom && isComplaintFormOpen && (
          <div className="p-6 border-b border-slate-700 bg-slate-800/80">
            <div className="bg-slate-700/60 border border-slate-600 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-5">
                <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                  <Wrench className="text-indigo-400" size={20} />
                </div>

                <div>
                  <h3 className="text-base font-semibold text-white">
                    Raise Maintenance Complaint
                  </h3>

                  <p className="text-xs text-slate-400 mt-1">
                    Describe the maintenance issue you are facing.
                  </p>
                </div>
              </div>

              <form onSubmit={handleCreateComplaint} className="space-y-4">
                {/* TITLE */}

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Complaint Title
                  </label>

                  <input
                    type="text"
                    value={complaintTitle}
                    onChange={(e) => setComplaintTitle(e.target.value)}
                    placeholder="Example: Fan not working"
                    disabled={actionLoading}
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* CATEGORY */}

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Category
                  </label>

                  <select
                    value={complaintCategory}
                    onChange={(e) => setComplaintCategory(e.target.value)}
                    disabled={actionLoading}
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Electrical">Electrical</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Cleaning">Cleaning</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Internet">Internet</option>
                    <option value="Water">Water</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* DESCRIPTION */}

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Description
                  </label>

                  <textarea
                    value={complaintDescription}
                    onChange={(e) => setComplaintDescription(e.target.value)}
                    placeholder="Explain the maintenance problem..."
                    rows="4"
                    disabled={actionLoading}
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* BUTTONS */}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsComplaintFormOpen(false)}
                    disabled={actionLoading}
                    className="px-4 py-2.5 rounded-lg bg-slate-600 hover:bg-slate-500 text-white text-sm transition disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition disabled:bg-slate-600 disabled:cursor-not-allowed"
                  >
                    {actionLoading ? "Submitting..." : "Submit Complaint"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TABLE */}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-700/50">
              <tr className="text-xs uppercase tracking-wide text-slate-300">
                <th className="px-5 py-4">Resident</th>
                <th className="px-5 py-4">Complaint</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Priority</th>
                <th className="px-5 py-4">Assigned Staff</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {complaints.length > 0 ? (
                complaints.map((item) => {
                  const currentStatus = item.status || "Pending";
                  const currentPriority = item.priority || "Medium";

                  return (
                    <tr
                      key={item._id}
                      className="border-t border-slate-700 hover:bg-slate-700/20 transition"
                    >
                      {/* RESIDENT */}

                      <td className="px-5 py-4">
                        <div>
                          <p className="font-medium text-white">
                            {item.student?.name || "Unknown"}
                          </p>

                          {item.student?.email && (
                            <p className="text-xs text-slate-500 mt-1">
                              {item.student.email}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* COMPLAINT */}

                      <td className="px-5 py-4">
                        <div className="min-w-[180px]">
                          <p className="font-medium text-white">
                            {item.title || "Untitled Complaint"}
                          </p>

                          {item.description && (
                            <p className="text-xs text-slate-500 mt-1 truncate max-w-xs">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* CATEGORY */}

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-700 border border-slate-600 text-xs text-slate-300">
                          {item.category || "General"}
                        </span>
                      </td>

                      {/* PRIORITY */}

                      <td className="px-5 py-4">
                        {canAssignComplaints ? (
                          <select
                            value={currentPriority}
                            onChange={(e) =>
                              handlePriority(item._id, e.target.value)
                            }
                            disabled={actionLoading}
                            className={`border rounded-lg px-3 py-2 text-xs font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 ${getPriorityStyle(
                              currentPriority,
                            )}`}
                          >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                            <option value="Urgent">Urgent</option>
                          </select>
                        ) : (
                          <span
                            className={`inline-flex items-center px-3 py-1.5 rounded-lg border text-xs font-medium ${getPriorityStyle(
                              currentPriority,
                            )}`}
                          >
                            {currentPriority}
                          </span>
                        )}
                      </td>

                      {/* ASSIGNED STAFF */}

                      <td className="px-5 py-4">
                        {canAssignComplaints ? (
                          <select
                            value={item.assignedStaff?._id || ""}
                            onChange={(e) =>
                              handleAssign(item._id, e.target.value)
                            }
                            disabled={actionLoading}
                            className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-xs text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          >
                            <option value="">Select staff</option>

                            {staff.map((member) => (
                              <option key={member._id} value={member._id}>
                                {member.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-slate-300">
                            {item.assignedStaff?.name || "Not assigned"}
                          </span>
                        )}
                      </td>

                      {/* STATUS */}

                      <td className="px-5 py-4">
                        {canUpdateStatus ? (
                          <select
                            value={currentStatus}
                            onChange={(e) =>
                              handleStatus(
                                item._id,
                                currentStatus,
                                e.target.value,
                              )
                            }
                            disabled={actionLoading}
                            className={`min-w-[130px] border rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer appearance-auto focus:outline-none focus:ring-2 focus:ring-indigo-500 ${getStatusStyle(
                              currentStatus,
                            )}`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        ) : (
                          <span
                            className={`inline-flex items-center px-3 py-1.5 rounded-lg border text-xs font-semibold ${getStatusStyle(
                              currentStatus,
                            )}`}
                          >
                            {currentStatus}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-12 text-center text-slate-400"
                  >
                    No maintenance requests yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* STATUS CONFIRMATION MODAL */}

      {pendingStatusChange && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl p-6">
            <h3 className="text-lg font-semibold text-white">
              Change Complaint Status
            </h3>

            <p className="text-sm text-slate-400 mt-2">
              Are you sure you want to change this complaint status to{" "}
              <span className="text-white font-semibold">
                "{pendingStatusChange.newStatus}"
              </span>
              ?
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={cancelStatusChange}
                disabled={actionLoading}
                className="px-4 py-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmStatusChange}
                disabled={actionLoading}
                className="px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition disabled:bg-slate-600 disabled:cursor-not-allowed"
              >
                {actionLoading ? "Updating..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MaintenanceSection;
