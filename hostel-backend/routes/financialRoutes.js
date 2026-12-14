const express = require("express");

const Invoice = require("../models/Invoice");
const Room = require("../models/Room");
const Expense = require("../models/Expense");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

const monthKey = (date) =>
  new Date(date).toLocaleString("en-IN", {
    month: "short",
    year: "numeric",
  });

// =====================================================
// FINANCIAL REPORT
// =====================================================

router.get(
  "/financial",
  protect,
  authorize("admin", "staff"),
  async (req, res) => {
    try {
      const invoices = await Invoice.find().sort({
        createdAt: 1,
      });

      const rooms = await Room.find();

      const expenses = await Expense.find().sort({
        date: 1,
      });

      const paidInvoices = invoices.filter(
        (invoice) => invoice.status === "Paid"
      );

      const pendingInvoices = invoices.filter(
        (invoice) =>
          invoice.status === "Unpaid" ||
          invoice.status === "Overdue" ||
          invoice.status === "Partially Paid"
      );

      const totalRevenue = paidInvoices.reduce(
        (sum, invoice) =>
          sum + Number(invoice.amount || 0),
        0
      );

      const outstandingAmount = pendingInvoices.reduce(
        (sum, invoice) =>
          sum +
          Math.max(
            Number(invoice.amount || 0) -
              Number(invoice.paidAmount || 0),
            0
          ),
        0
      );

      const totalBilled = invoices.reduce(
        (sum, invoice) =>
          sum + Number(invoice.amount || 0),
        0
      );

      const totalExpenses = expenses.reduce(
        (sum, expense) =>
          sum + Number(expense.amount || 0),
        0
      );

      const netProfit = totalRevenue - totalExpenses;

      const totalRooms = rooms.length;

      const totalBeds = rooms.reduce(
        (sum, room) =>
          sum + Number(room.capacity || 0),
        0
      );

      const occupiedBeds = rooms.reduce(
        (sum, room) =>
          sum + Number(room.occupied || 0),
        0
      );

      const availableBeds = Math.max(
        totalBeds - occupiedBeds,
        0
      );

      const occupancyRate =
        totalBeds > 0
          ? Number(
              (
                (occupiedBeds / totalBeds) *
                100
              ).toFixed(2)
            )
          : 0;

      // =====================================================
      // MONTHLY FINANCIAL PERFORMANCE
      // =====================================================

      const monthly = {};

      const ensureMonth = (key) => {
        if (!monthly[key]) {
          monthly[key] = {
            month: key,
            revenue: 0,
            expenses: 0,
            net: 0,
          };
        }
      };

      paidInvoices.forEach((invoice) => {
        const date =
          invoice.paymentDate ||
          invoice.createdAt;

        if (!date) return;

        const key = monthKey(date);

        ensureMonth(key);

        monthly[key].revenue +=
          Number(invoice.amount || 0);
      });

      expenses.forEach((expense) => {
        if (!expense.date) return;

        const key = monthKey(expense.date);

        ensureMonth(key);

        monthly[key].expenses +=
          Number(expense.amount || 0);
      });

      const financialHistory = Object.values(
        monthly
      ).map((item) => ({
        ...item,
        net:
          item.revenue -
          item.expenses,
      }));

      // =====================================================
      // REVENUE BY MONTH
      // =====================================================

      const revenueByMonth =
        financialHistory.map((item) => ({
          month: item.month,
          revenue: item.revenue,
        }));

      // =====================================================
      // EXPENSES BY MONTH
      // =====================================================

      const expenseByMonth =
        financialHistory.map((item) => ({
          month: item.month,
          expenses: item.expenses,
        }));

      // =====================================================
      // PAYMENT SUMMARY
      // =====================================================

      const paymentSummary = {
        paidInvoices:
          paidInvoices.length,

        unpaidInvoices:
          pendingInvoices.length,

        totalInvoices:
          invoices.length,

        paidPercentage:
          invoices.length > 0
            ? Number(
                (
                  (paidInvoices.length /
                    invoices.length) *
                  100
                ).toFixed(2)
              )
            : 0,
      };

      // =====================================================
      // RESPONSE
      // =====================================================

      res.json({
        success: true,

        summary: {
          totalRevenue,
          totalExpenses,
          netProfit,
          outstandingAmount,
          totalBilled,
          totalRooms,
          totalBeds,
          occupiedBeds,
          availableBeds,
          occupancyRate,
        },

        paymentSummary,

        financialHistory,

        revenueByMonth,

        expenseByMonth,

        expenses,
      });
    } catch (error) {
      console.error(
        "Financial report error:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to generate financial report",
        error: error.message,
      });
    }
  }
);

module.exports = router;