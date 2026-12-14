import React, { useEffect, useState } from "react";
import API from "../api/axios";
import { Receipt } from "lucide-react";

const CreateInvoiceModal = ({ onInvoiceCreated }) => {
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [creating, setCreating] = useState(false);

  const [newInvoice, setNewInvoice] = useState({
    studentId: "",
    month: "August 2026 Rent",
    amount: "",
    dueDate: "",
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoadingStudents(true);

      const response = await API.get("/users");

      const users = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.users)
          ? response.data.users
          : [];

      const studentUsers = users.filter(
        (user) => user?.role?.toString().trim().toLowerCase() === "student",
      );

      setStudents(studentUsers);
    } catch (error) {
      console.error("Failed to fetch students:", error);

      setStudents([]);

      alert(error.response?.data?.message || "Failed to load residents.");
    } finally {
      setLoadingStudents(false);
    }
  };

  const handleInvoiceSubmit = async (e) => {
    e.preventDefault();

    if (!newInvoice.studentId) {
      alert("Please select a resident.");
      return;
    }

    const amount = Number(newInvoice.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    if (!newInvoice.dueDate) {
      alert("Please select a due date.");
      return;
    }

    try {
      setCreating(true);

      /*
       * IMPORTANT
       * --------------------------------------------------
       * The amount entered by admin is the BASE invoice
       * amount.
       *
       * There are currently:
       * - No additional charges
       * - No discount
       * - No late fee
       *
       * Therefore:
       *
       * final amount = base amount
       *
       * Example:
       * ₹10,000 entered
       * → baseAmount = ₹10,000
       * → additionalCharges = []
       * → discount = ₹0
       * → lateFee = ₹0
       * → amount = ₹10,000
       */

      const invoiceData = {
        studentId: newInvoice.studentId,

        month: newInvoice.month.trim(),

        amount: amount,

        baseAmount: amount,

        additionalCharges: [],

        discount: 0,

        lateFee: 0,

        dueDate: newInvoice.dueDate,

        paymentPlan: "Full",

        totalInstallments: 1,

        notes: "",
      };

      console.log("Creating invoice with:", invoiceData);

      const response = await API.post("/invoices", invoiceData);

      console.log("Invoice created:", response.data);

      alert(
        `Invoice created successfully for ₹${amount.toLocaleString("en-IN")}.`,
      );

      setNewInvoice({
        studentId: "",
        month: "August 2026 Rent",
        amount: "",
        dueDate: "",
      });

      if (onInvoiceCreated) {
        await onInvoiceCreated();
      }
    } catch (error) {
      console.error("Create invoice error:", error);

      alert(error.response?.data?.message || "Failed to create invoice.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Receipt size={20} className="text-purple-400" />
        Issue Fee / Rent Invoice
      </h2>

      <form onSubmit={handleInvoiceSubmit} className="space-y-4">
        {/* Resident */}

        <div>
          <label className="block text-sm text-slate-300 mb-1">
            Select Resident
          </label>

          <select
            required
            value={newInvoice.studentId}
            onChange={(e) =>
              setNewInvoice({
                ...newInvoice,
                studentId: e.target.value,
              })
            }
            className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white focus:outline-none focus:border-purple-500"
          >
            <option value="">
              {loadingStudents ? "Loading residents..." : "Select resident"}
            </option>

            {students.map((student) => (
              <option
                key={student._id || student.id}
                value={student._id || student.id}
              >
                {student.name} - {student.email}
                {student.roomNumber ? ` - Room ${student.roomNumber}` : ""}
              </option>
            ))}
          </select>

          {!loadingStudents && students.length === 0 && (
            <p className="text-sm text-yellow-400 mt-2">
              No registered residents found.
            </p>
          )}
        </div>

        {/* Month */}

        <div>
          <label className="block text-sm text-slate-300 mb-1">
            Month / Title
          </label>

          <input
            type="text"
            required
            placeholder="e.g. August 2026 Rent"
            className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white focus:outline-none focus:border-purple-500"
            value={newInvoice.month}
            onChange={(e) =>
              setNewInvoice({
                ...newInvoice,
                month: e.target.value,
              })
            }
          />
        </div>

        {/* Amount */}

        <div>
          <label className="block text-sm text-slate-300 mb-1">
            Amount (₹)
          </label>

          <input
            type="number"
            required
            min="1"
            step="1"
            placeholder="e.g. 10000"
            className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white focus:outline-none focus:border-purple-500"
            value={newInvoice.amount}
            onChange={(e) =>
              setNewInvoice({
                ...newInvoice,
                amount: e.target.value,
              })
            }
          />

          {newInvoice.amount && (
            <p className="text-sm text-emerald-400 mt-2">
              Invoice Amount: ₹
              {Number(newInvoice.amount).toLocaleString("en-IN")}
            </p>
          )}
        </div>

        {/* Due Date */}

        <div>
          <label className="block text-sm text-slate-300 mb-1">Due Date</label>

          <input
            type="date"
            required
            className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white focus:outline-none focus:border-purple-500"
            value={newInvoice.dueDate}
            onChange={(e) =>
              setNewInvoice({
                ...newInvoice,
                dueDate: e.target.value,
              })
            }
          />
        </div>

        {/* Submit */}

        <button
          type="submit"
          disabled={creating || loadingStudents || students.length === 0}
          className="w-full bg-purple-600 hover:bg-purple-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white py-2.5 rounded-lg font-medium transition duration-200"
        >
          {creating ? "Creating Invoice..." : "Create Invoice"}
        </button>
      </form>
    </div>
  );
};

export default CreateInvoiceModal;
