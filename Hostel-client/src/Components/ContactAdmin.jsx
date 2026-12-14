import React, { useEffect, useRef, useState } from "react";
import API from "../api/axios";

const ContactAdmin = ({ user }) => {
  const [admins, setAdmins] = useState([]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("Normal");

  const [loading, setLoading] = useState(false);
  const [loadingAdmins, setLoadingAdmins] = useState(true);

  // =====================================================
  // SUCCESS MESSAGE
  // =====================================================

  const [successMessage, setSuccessMessage] = useState("");

  // =====================================================
  // CONTACT ADMIN SECTION REF
  // =====================================================

  const contactAdminRef = useRef(null);

  // =====================================================
  // FETCH ADMIN CONTACTS
  // =====================================================

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      setLoadingAdmins(true);

      const { data } = await API.get("/messages/contacts");

      const adminUsers = Array.isArray(data)
        ? data.filter((item) => item.role === "admin")
        : [];

      setAdmins(adminUsers);
    } catch (error) {
      console.error("Failed to fetch admin contacts:", error);
      setAdmins([]);
    } finally {
      setLoadingAdmins(false);
    }
  };

  // =====================================================
  // SEND MESSAGE
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!subject.trim() || !message.trim()) {
      return;
    }

    if (admins.length === 0) {
      return;
    }

    try {
      setLoading(true);

      await API.post("/messages/send", {
        recipientId: admins[0]._id,
        subject: subject.trim(),
        message: message.trim(),
        type: "normal",
      });

      // =================================================
      // CLEAR FORM
      // =================================================

      setSubject("");
      setMessage("");
      setPriority("Normal");

      // =================================================
      // SHOW SUCCESS MESSAGE
      // =================================================

      setSuccessMessage(
        "Your message has been sent to the hostel administration successfully.",
      );

      // =================================================
      // SCROLL TO CONTACT ADMIN SECTION
      // =================================================

      setTimeout(() => {
        contactAdminRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 100);

      // =================================================
      // HIDE SUCCESS MESSAGE AFTER 4 SECONDS
      // =================================================

      setTimeout(() => {
        setSuccessMessage("");
      }, 4000);
    } catch (error) {
      console.error("Contact admin error:", error);

      setSuccessMessage("");

      alert(
        error.response?.data?.message ||
          "Failed to send message to hostel administration.",
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <section
      ref={contactAdminRef}
      className="bg-slate-800 border border-slate-700 rounded-2xl p-6 scroll-mt-6"
    >
      {/* =================================================
          HEADER
      ================================================== */}

      <div className="mb-5">
        <h2 className="text-lg font-semibold text-white">Contact Admin</h2>

        <p className="text-sm text-slate-400 mt-1">
          Contact hostel administration for room allocation, fees, general
          questions, requests, or other concerns.
        </p>
      </div>

      {/* =================================================
          SUCCESS MESSAGE
      ================================================== */}

      {successMessage && (
        <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          {successMessage}
        </div>
      )}

      {/* =================================================
          FORM
      ================================================== */}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* SUBJECT */}

        <div>
          <label className="block text-sm text-slate-300 mb-2">Subject</label>

          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Room allocation request"
            maxLength={150}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* PRIORITY */}

        <div>
          <label className="block text-sm text-slate-300 mb-2">Priority</label>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="Normal">Normal</option>
            <option value="High">High</option>
          </select>
        </div>

        {/* MESSAGE */}

        <div>
          <label className="block text-sm text-slate-300 mb-2">Message</label>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your message to hostel administration..."
            rows={6}
            maxLength={2000}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <p className="text-xs text-slate-500 mt-1 text-right">
            {message.length}/2000
          </p>
        </div>

        {/* SEND BUTTON */}

        <button
          type="submit"
          disabled={loading || loadingAdmins}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white px-5 py-2.5 rounded-lg font-medium transition"
        >
          {loading
            ? "Sending..."
            : loadingAdmins
              ? "Loading..."
              : "Send to Admin"}
        </button>
      </form>
    </section>
  );
};

export default ContactAdmin;
