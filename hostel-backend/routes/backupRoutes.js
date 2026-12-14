const express = require("express");
const fs = require("fs");
const path = require("path");

const User = require("../models/User");
const Room = require("../models/Room");
const Invoice = require("../models/Invoice");
const Complaint = require("../models/Complaint");
const Expense = require("../models/Expense");
const Notification = require("../models/Notification");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// =====================================================
// CREATE DATABASE BACKUP
// Admin only
// =====================================================

router.get(
  "/create",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const [
        users,
        rooms,
        invoices,
        complaints,
        expenses,
        notifications,
      ] = await Promise.all([
        User.find().select("-password"),
        Room.find(),
        Invoice.find(),
        Complaint.find(),
        Expense.find(),
        Notification.find(),
      ]);

      const backup = {
        backupDate: new Date().toISOString(),
        database: "hostelDB",

        data: {
          users,
          rooms,
          invoices,
          complaints,
          expenses,
          notifications,
        },

        counts: {
          users: users.length,
          rooms: rooms.length,
          invoices: invoices.length,
          complaints: complaints.length,
          expenses: expenses.length,
          notifications: notifications.length,
        },
      };

      const backupDirectory = path.join(
        __dirname,
        "../backups"
      );

      if (!fs.existsSync(backupDirectory)) {
        fs.mkdirSync(backupDirectory, {
          recursive: true,
        });
      }

      const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, "-");

      const fileName = `hostel-backup-${timestamp}.json`;

      const filePath = path.join(
        backupDirectory,
        fileName
      );

      fs.writeFileSync(
        filePath,
        JSON.stringify(backup, null, 2),
        "utf8"
      );

      res.download(
        filePath,
        fileName,
        (error) => {
          if (error) {
            console.error(
              "Backup download error:",
              error
            );
          }

          // Delete temporary backup after download
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        }
      );
    } catch (error) {
      console.error(
        "Database backup error:",
        error
      );

      res.status(500).json({
        success: false,
        message: "Failed to create database backup",
        error: error.message,
      });
    }
  }
);

// =====================================================
// BACKUP INFORMATION
// =====================================================

router.get(
  "/info",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const [
        users,
        rooms,
        invoices,
        complaints,
        expenses,
        notifications,
      ] = await Promise.all([
        User.countDocuments(),
        Room.countDocuments(),
        Invoice.countDocuments(),
        Complaint.countDocuments(),
        Expense.countDocuments(),
        Notification.countDocuments(),
      ]);

      res.json({
        success: true,
        message: "Backup information retrieved successfully",

        backupContents: {
          users,
          rooms,
          invoices,
          complaints,
          expenses,
          notifications,
        },

        totalRecords:
          users +
          rooms +
          invoices +
          complaints +
          expenses +
          notifications,

        generatedAt: new Date(),
      });
    } catch (error) {
      console.error(
        "Backup information error:",
        error
      );

      res.status(500).json({
        success: false,
        message: "Failed to get backup information",
        error: error.message,
      });
    }
  }
);

module.exports = router;