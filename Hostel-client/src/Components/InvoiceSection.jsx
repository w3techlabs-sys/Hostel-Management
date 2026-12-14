import { IndianRupee } from "lucide-react";

const InvoiceSection = ({ invoices, user, onPayInvoice }) => {
  return (
    <div
      id="invoice-section"
      className="bg-slate-800 p-6 rounded-2xl border border-slate-700"
    >
      <div className="flex items-center gap-2 mb-5">
        <IndianRupee size={20} className="text-purple-400" />

        <div>
          <h2 className="text-lg font-semibold text-white">
            Room Rent & Fee Invoices
          </h2>

          <p className="text-sm text-slate-400">
            View and manage hostel fee invoices
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-700/50 text-slate-200 text-xs uppercase">
            <tr>
              <th className="p-3">Resident</th>
              <th className="p-3">Room</th>
              <th className="p-3">Month</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Due Date</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {invoices.length > 0 ? (
              invoices.map((invoice) => (
                <tr
                  key={invoice._id}
                  className="border-t border-slate-700 hover:bg-slate-700/20 transition"
                >
                  {/* Resident */}
                  <td className="p-3">
                    <div className="font-medium text-white">
                      {invoice.student?.name || "Unknown Resident"}
                    </div>

                    <div className="text-xs text-slate-400 mt-1">
                      {invoice.student?.email || "-"}
                    </div>
                  </td>

                  {/* Room */}
                  <td className="p-3">
                    {invoice.student?.roomNumber || "Not Allocated"}
                  </td>

                  {/* Month */}
                  <td className="p-3 font-medium text-white">
                    {invoice.month}
                  </td>

                  {/* Amount */}
                  <td className="p-3">
                    ₹{Number(invoice.amount || 0).toLocaleString("en-IN")}
                  </td>

                  {/* Due Date */}
                  <td className="p-3">
                    {invoice.dueDate
                      ? new Date(invoice.dueDate).toLocaleDateString("en-IN")
                      : "-"}
                  </td>

                  {/* Status */}
                  <td className="p-3">
                    <span
                      className={
                        invoice.status === "Paid"
                          ? "text-emerald-400"
                          : invoice.status === "Overdue"
                            ? "text-orange-400"
                            : "text-red-400"
                      }
                    >
                      {invoice.status}
                    </span>
                  </td>

                  {/* Action */}
                  <td className="p-3">
                    {user?.role === "student" && invoice.status !== "Paid" ? (
                      <button
                        onClick={() => onPayInvoice(invoice)}
                        className="bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 rounded-lg text-xs transition"
                      >
                        Pay with Razorpay
                      </button>
                    ) : invoice.status === "Paid" ? (
                      <span className="text-xs text-emerald-400">Paid</span>
                    ) : (
                      <span className="text-xs text-slate-400">
                        Student payment only
                      </span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="p-6 text-center text-slate-400">
                  No invoices issued yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InvoiceSection;
