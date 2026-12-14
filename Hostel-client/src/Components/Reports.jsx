import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { BarChart3 } from "lucide-react";

const PAYMENT_COLORS = ["#10b981", "#ef4444"];
const OCCUPANCY_COLORS = ["#6366f1", "#475569"];

const Reports = ({
  paidRevenue,
  outstandingAmount,
  occupiedBeds,
  totalBeds,
  invoices,
}) => {
  // =====================================================
  // SAFE VALUES
  // =====================================================

  const safePaidRevenue = Number(paidRevenue || 0);
  const safeOutstandingAmount = Number(outstandingAmount || 0);
  const safeOccupiedBeds = Number(occupiedBeds || 0);
  const safeTotalBeds = Number(totalBeds || 0);

  const safeInvoices = Array.isArray(invoices) ? invoices : [];

  // =====================================================
  // BED CALCULATIONS
  // =====================================================

  const availableBeds = Math.max(safeTotalBeds - safeOccupiedBeds, 0);

  // =====================================================
  // REVENUE DATA
  // =====================================================

  const financialData = [
    {
      name: "Paid",
      amount: safePaidRevenue,
    },
    {
      name: "Outstanding",
      amount: safeOutstandingAmount,
    },
  ];

  // =====================================================
  // PAYMENT STATUS
  // =====================================================
  //
  // Paid       -> Paid
  // Unpaid     -> Unpaid
  // Overdue    -> Unpaid
  // Partially Paid -> Unpaid
  //
  // =====================================================

  const paidInvoices = safeInvoices.filter(
    (invoice) => invoice?.status === "Paid",
  ).length;

  const unpaidInvoices = safeInvoices.filter(
    (invoice) =>
      invoice?.status === "Unpaid" ||
      invoice?.status === "Overdue" ||
      invoice?.status === "Partially Paid",
  ).length;

  const paymentData = [
    {
      name: "Paid",
      value: paidInvoices,
    },
    {
      name: "Unpaid",
      value: unpaidInvoices,
    },
  ];

  // =====================================================
  // OCCUPANCY DATA
  // =====================================================

  const occupancyData = [
    {
      name: "Occupied",
      value: safeOccupiedBeds,
    },
    {
      name: "Available",
      value: availableBeds,
    },
  ];

  // =====================================================
  // PAYMENT LABEL
  // =====================================================

  const renderPaymentLabel = ({ name, percent }) => {
    if (!percent || percent <= 0) {
      return null;
    }

    return `${name} ${(percent * 100).toFixed(0)}%`;
  };

  // =====================================================
  // OCCUPANCY LABEL
  // =====================================================

  const renderOccupancyLabel = ({ name, percent }) => {
    if (!percent || percent <= 0) {
      return null;
    }

    return `${name} ${(percent * 100).toFixed(0)}%`;
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <section className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
      {/* =================================================
          HEADER
      ================================================== */}

      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-indigo-500/10">
          <BarChart3 size={22} className="text-indigo-400" />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-white">
            Financial & Occupancy Reports
          </h2>

          <p className="text-sm text-slate-400">
            Monitor hostel performance at a glance
          </p>
        </div>
      </div>

      {/* =================================================
          CHART GRID
      ================================================== */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* =================================================
            REVENUE OVERVIEW
        ================================================== */}

        <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-4">
          <h3 className="font-medium mb-4 text-white">Revenue Overview</h3>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={financialData}
                margin={{
                  top: 10,
                  right: 10,
                  left: 0,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

                <XAxis dataKey="name" stroke="#94a3b8" />

                <YAxis stroke="#94a3b8" allowDecimals={false} />

                <Tooltip
                  formatter={(value) =>
                    `₹${Number(value).toLocaleString("en-IN")}`
                  }
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                    color: "#ffffff",
                  }}
                />

                <Bar dataKey="amount" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* =================================================
            PAYMENT STATUS
        ================================================== */}

        <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-4">
          <h3 className="font-medium mb-4 text-white">Payment Status</h3>

          <div className="h-64">
            {paidInvoices === 0 && unpaidInvoices === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400">
                No invoice data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentData}
                    cx="50%"
                    cy="45%"
                    innerRadius={45}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                    nameKey="name"
                    label={renderPaymentLabel}
                    labelLine={false}
                    isAnimationActive={true}
                  >
                    {paymentData.map((entry, index) => (
                      <Cell
                        key={`payment-${entry.name}`}
                        fill={PAYMENT_COLORS[index]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value, name) => [
                      `${value} invoice${Number(value) === 1 ? "" : "s"}`,
                      name,
                    ]}
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                      color: "#ffffff",
                    }}
                  />

                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* =================================================
            BED OCCUPANCY
        ================================================== */}

        <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-4">
          <h3 className="font-medium mb-4 text-white">Bed Occupancy</h3>

          <div className="h-64">
            {safeTotalBeds === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400">
                No bed data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={occupancyData}
                    cx="50%"
                    cy="45%"
                    innerRadius={45}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                    nameKey="name"
                    label={renderOccupancyLabel}
                    labelLine={false}
                    isAnimationActive={true}
                  >
                    {occupancyData.map((entry, index) => (
                      <Cell
                        key={`occupancy-${entry.name}`}
                        fill={OCCUPANCY_COLORS[index]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value, name) => [
                      `${value} bed${Number(value) === 1 ? "" : "s"}`,
                      name,
                    ]}
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                      color: "#ffffff",
                    }}
                  />

                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Reports;
