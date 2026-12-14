import React, { useEffect, useState } from "react";
import { BarChart3, Wallet, AlertCircle, BedDouble, RefreshCw } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import API from "../api/axios";

const FinancialReports = () => {
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  const fetchReport = async () => {
    try {
      setError("");
      const { data } = await API.get("/reports/financial");
      setReport(data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to load report.");
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const money = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN")}`;

  if (error)
    return (
      <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400">
        <p>{error}</p>
        <button
          onClick={fetchReport}
          className="mt-4 px-4 py-2 bg-indigo-600 rounded-lg text-white"
        >
          Try Again
        </button>
      </div>
    );

  if (!report)
    return (
      <div className="flex justify-center p-10 text-slate-400">
        <RefreshCw className="animate-spin mr-2" /> Loading report...
      </div>
    );

  const s = report.summary || {};
  const p = report.paymentSummary || {};
  const revenue = report.revenueByMonth || [];
  const billing = report.billingByMonth || [];

  const cards = [
    ["Total Revenue", money(s.totalRevenue), "text-emerald-400"],
    ["Outstanding", money(s.outstandingAmount), "text-red-400"],
    ["Total Billed", money(s.totalBilled), "text-blue-400"],
    ["Occupancy", `${s.occupancyRate || 0}%`, "text-orange-400"],
  ];

  const paymentData = [
    { name: "Paid", value: p.paidInvoices || 0 },
    { name: "Unpaid", value: p.unpaidInvoices || 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Financial Reports</h2>
          <p className="text-sm text-slate-400">
            Revenue, billing, payments and occupancy.
          </p>
        </div>

        <button
          onClick={fetchReport}
          className="flex gap-2 items-center px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
        >
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map(([title, value, color]) => (
          <div
            key={title}
            className="bg-slate-800 border border-slate-700 rounded-2xl p-5"
          >
            <p className="text-sm text-slate-400">{title}</p>
            <p className={`text-2xl font-bold mt-2 ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <ChartCard title="Revenue Over Time" icon={<BarChart3 />}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={revenue}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="month" tick={{ fill: "#94a3b8" }} />
            <YAxis tick={{ fill: "#94a3b8" }} />
            <Tooltip formatter={(v) => [money(v), "Revenue"]} />
            <Bar dataKey="revenue" fill="#10b981" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ChartCard title="Monthly Billing" icon={<Wallet />}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={billing}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="month" tick={{ fill: "#94a3b8" }} />
              <YAxis tick={{ fill: "#94a3b8" }} />
              <Tooltip formatter={(v) => [money(v), "Billed"]} />
              <Bar dataKey="amount" fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Payment Status" icon={<AlertCircle />}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={paymentData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={85}
                innerRadius={45}
              >
                <Cell fill="#10b981" />
                <Cell fill="#ef4444" />
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-5">
          <BedDouble className="text-orange-400" />
          <h3 className="text-lg font-semibold text-white">
            Occupancy Overview
          </h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Info title="Rooms" value={s.totalRooms} />
          <Info title="Beds" value={s.totalBeds} />
          <Info title="Occupied" value={s.occupiedBeds} />
          <Info title="Available" value={s.availableBeds} />
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-400">Occupancy</span>
            <span className="text-white">{s.occupancyRate || 0}%</span>
          </div>

          <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500"
              style={{
                width: `${Math.min(Number(s.occupancyRate || 0), 100)}%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
        <h3 className="text-lg font-semibold text-white mb-4">
          Financial Summary
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Info title="Total Invoices" value={p.totalInvoices} />
          <Info title="Collection Rate" value={`${p.paidPercentage || 0}%`} />
          <Info
            title="Outstanding"
            value={money(s.outstandingAmount)}
          />
        </div>
      </div>
    </div>
  );
};

const ChartCard = ({ title, icon, children }) => (
  <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
    <div className="flex items-center gap-3 mb-5 text-white">
      <span className="text-indigo-400">{icon}</span>
      <h3 className="text-lg font-semibold">{title}</h3>
    </div>
    <div className="h-72">{children}</div>
  </div>
);

const Info = ({ title, value }) => (
  <div className="bg-slate-900 rounded-xl p-4">
    <p className="text-xs text-slate-400">{title}</p>
    <p className="text-2xl font-bold text-white mt-1">{value || 0}</p>
  </div>
);

export default FinancialReports;