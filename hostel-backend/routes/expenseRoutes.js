const express = require("express");
const Expense = require("../models/Expense");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// GET EXPENSES
router.get(
  "/",
  protect,
  authorize("admin", "staff"),
  async (req, res) => {
    try {
      const expenses = await Expense.find().sort({ date: -1 });
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// CREATE EXPENSE
router.post(
  "/",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const { title, category, amount, date, description } = req.body;

      if (!title || amount === undefined || !date) {
        return res.status(400).json({
          message: "Title, amount and date are required",
        });
      }

      const numericAmount = Number(amount);

      if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        return res.status(400).json({
          message: "Expense amount must be greater than 0",
        });
      }

      const expense = await Expense.create({
        title: title.trim(),
        category: category || "Other",
        amount: numericAmount,
        date,
        description: description || "",
      });

      res.status(201).json(expense);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// DELETE EXPENSE
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const expense = await Expense.findById(req.params.id);

      if (!expense) {
        return res.status(404).json({
          message: "Expense not found",
        });
      }

      await expense.deleteOne();

      res.json({
        message: "Expense deleted successfully",
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

module.exports = router;