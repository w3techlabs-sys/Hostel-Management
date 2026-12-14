import React, { useState } from "react";
import API from "../api/axios";
import { Plus, X, RefreshCw } from "lucide-react";

const CreateComplaintModal = ({
  isOpen,
  onClose,
  onComplaintCreated,
  user,
}) => {
  const [newComplaint, setNewComplaint] = useState({
    title: "",
    description: "",
    category: "Electrical",
  });

  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const studentId = user?.id || user?._id;

    if (!studentId) {
      alert("User session error. Please log in again.");
      return;
    }

    try {
      setSubmitting(true);

      await API.post("/complaints/create", newComplaint);

      setNewComplaint({
        title: "",
        description: "",
        category: "Electrical",
      });

      if (onComplaintCreated) {
        await onComplaintCreated();
      }

      onClose();
    } catch (err) {
      console.error("Create complaint error:", err);

      alert(
        "Failed to submit complaint: " +
          (err.response?.data?.message || err.message),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 border border-slate-700 w-full max-w-md rounded-xl p-6 shadow-2xl relative">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          className="absolute top-4 right-4 text-slate-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <X size={20} />
        </button>

        {/* Header */}
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Plus size={20} className="text-indigo-400" />
          Raise Maintenance Issue
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm text-slate-300 mb-1">Title</label>

            <input
              type="text"
              required
              disabled={submitting}
              placeholder="e.g. Leaking Tap"
              className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              value={newComplaint.title}
              onChange={(e) =>
                setNewComplaint({
                  ...newComplaint,
                  title: e.target.value,
                })
              }
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm text-slate-300 mb-1">
              Category
            </label>

            <select
              disabled={submitting}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              value={newComplaint.category}
              onChange={(e) =>
                setNewComplaint({
                  ...newComplaint,
                  category: e.target.value,
                })
              }
            >
              <option value="Electrical">Electrical</option>
              <option value="Plumbing">Plumbing</option>
              <option value="Cleaning">Cleaning</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm text-slate-300 mb-1">
              Description
            </label>

            <textarea
              required
              rows="3"
              disabled={submitting}
              placeholder="Describe the issue..."
              className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              value={newComplaint.description}
              onChange={(e) =>
                setNewComplaint({
                  ...newComplaint,
                  description: e.target.value,
                })
              }
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white py-2.5 rounded-lg font-medium transition duration-200 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                Submitting Request...
              </>
            ) : (
              <>
                <Plus size={18} />
                Submit Request
              </>
            )}
          </button>
        </form>

        {/* Full Loading Overlay */}
        {submitting && (
          <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm rounded-xl flex items-center justify-center z-10">
            <div className="text-center">
              <RefreshCw
                size={40}
                className="text-indigo-400 animate-spin mx-auto mb-3"
              />

              <p className="text-white font-medium">
                Submitting maintenance request...
              </p>

              <p className="text-slate-400 text-sm mt-1">Please wait</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateComplaintModal;
