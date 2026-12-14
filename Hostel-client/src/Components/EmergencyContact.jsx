import React, { useEffect, useState } from "react";

import { AlertTriangle, Send, RefreshCw } from "lucide-react";

import API from "../api/axios";

const EmergencyContact = ({ user }) => {
  const [admins, setAdmins] = useState([]);

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [loadingAdmins, setLoadingAdmins] = useState(true);
  const [sending, setSending] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // =====================================================
  // FETCH ADMIN CONTACTS
  // =====================================================

  const fetchContacts = async () => {
    try {
      setLoadingAdmins(true);

      const response = await API.get("/messages/contacts");

      const users = Array.isArray(response.data) ? response.data : [];

      const adminUsers = users.filter(
        (item) => item.role?.toLowerCase() === "admin",
      );

      setAdmins(adminUsers);
    } catch (error) {
      console.error("Failed to fetch admin contacts:", error);

      setAdmins([]);
    } finally {
      setLoadingAdmins(false);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    fetchContacts();
  }, []);

  // =====================================================
  // SEND EMERGENCY MESSAGE
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    if (!subject.trim()) {
      setErrorMessage("Please enter a subject.");
      return;
    }

    if (!message.trim()) {
      setErrorMessage("Please enter your emergency message.");
      return;
    }

    if (admins.length === 0) {
      setErrorMessage("No administrator is available.");
      return;
    }

    try {
      setSending(true);

      await API.post("/messages/send", {
        recipientId: admins[0]._id,
        subject: subject.trim(),
        message: message.trim(),
        type: "emergency",
      });

      // =================================================
      // SUCCESS
      // =================================================

      setSuccessMessage(
        "Your emergency message has been sent to the hostel administration.",
      );

      // Clear form
      setSubject("");
      setMessage("");
    } catch (error) {
      console.error("Send emergency message error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Failed to send your emergency message. Please try again.",
      );
    } finally {
      setSending(false);
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <section className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
      {/* =================================================
          HEADER
      ================================================== */}

      <div className="mb-6">
        <div className="flex items-center gap-2">
          <AlertTriangle size={22} className="text-red-400" />

          <h2 className="text-lg font-semibold text-white">
            Emergency Contact
          </h2>
        </div>

        <p className="text-sm text-slate-400 mt-2">
          Contact hostel administration for urgent hostel emergencies or
          immediate assistance.
        </p>
      </div>

      {/* =================================================
          EMERGENCY NOTICE
      ================================================== */}

      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6">
        <div className="flex gap-3">
          <AlertTriangle
            size={22}
            className="text-red-400 flex-shrink-0 mt-0.5"
          />

          <div>
            <p className="text-red-300 font-semibold">
              Emergency Support
            </p>

            <p className="text-sm text-red-200/70 mt-1">
              Use this section only for urgent hostel emergencies. Every
              message sent here is automatically marked as an Emergency.
            </p>
          </div>
        </div>
      </div>

      {/* =================================================
          SUCCESS MESSAGE
      ================================================== */}

      {successMessage && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl px-4 py-3 mb-5 text-sm">
          {successMessage}
        </div>
      )}

      {/* =================================================
          ERROR MESSAGE
      ================================================== */}

      {errorMessage && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl px-4 py-3 mb-5 text-sm">
          {errorMessage}
        </div>
      )}

      {/* =================================================
          EMERGENCY FORM
      ================================================== */}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* =================================================
            SUBJECT
        ================================================== */}

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Subject
          </label>

          <input
            type="text"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setSuccessMessage("");
              setErrorMessage("");
            }}
            placeholder="Example: Water leakage emergency"
            maxLength={150}
            className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-4 py-3 outline-none focus:border-red-500 transition placeholder:text-slate-600"
          />
        </div>

        {/* =================================================
            FIXED EMERGENCY PRIORITY
        ================================================== */}

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Priority
          </label>

          <div className="w-full bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 font-semibold">
            Emergency
          </div>

          <p className="text-xs text-slate-500 mt-1">
            Emergency priority is automatically applied.
          </p>
        </div>

        {/* =================================================
            MESSAGE
        ================================================== */}

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Message
          </label>

          <textarea
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setSuccessMessage("");
              setErrorMessage("");
            }}
            placeholder="Explain what happened and what immediate help you need..."
            rows={5}
            maxLength={2000}
            className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-4 py-3 outline-none focus:border-red-500 transition resize-none placeholder:text-slate-600"
          />

          <p className="text-xs text-slate-500 mt-1 text-right">
            {message.length}/2000
          </p>
        </div>

        {/* =================================================
            SUBMIT BUTTON
        ================================================== */}

        <button
          type="submit"
          disabled={sending || loadingAdmins || admins.length === 0}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 disabled:bg-red-600/50 disabled:cursor-not-allowed text-white px-5 py-3 rounded-xl font-medium transition"
        >
          {sending ? (
            <>
              <RefreshCw size={18} className="animate-spin" />
              Sending...
            </>
          ) : loadingAdmins ? (
            <>
              <RefreshCw size={18} className="animate-spin" />
              Loading...
            </>
          ) : (
            <>
              <Send size={18} />
              Send Emergency Message
            </>
          )}
        </button>
      </form>
    </section>
  );
};

export default EmergencyContact;
