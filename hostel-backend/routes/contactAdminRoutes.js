const express = require("express");

const User = require("../models/User");
const Notification = require("../models/Notification");
const { protect, authorize } = require("../middleware/authMiddleware");
const { sendNotificationEmail } = require("../services/notificationService");

const router = express.Router();

// =====================================================
// STUDENT -> CONTACT ADMIN
// =====================================================

router.post(
  "/",
  protect,
  authorize("student"),
  async (req, res) => {
    try {
      const { subject, message, priority } = req.body;

      if (!subject || !message) {
        return res.status(400).json({
          message: "Subject and message are required.",
        });
      }

      const cleanSubject = String(subject).trim();
      const cleanMessage = String(message).trim();

      if (!cleanSubject || !cleanMessage) {
        return res.status(400).json({
          message: "Subject and message cannot be empty.",
        });
      }

      if (cleanSubject.length > 150) {
        return res.status(400).json({
          message: "Subject cannot exceed 150 characters.",
        });
      }

      if (cleanMessage.length > 2000) {
        return res.status(400).json({
          message: "Message cannot exceed 2000 characters.",
        });
      }

      const allowedPriorities = ["Normal", "High"];

      const selectedPriority = allowedPriorities.includes(priority)
        ? priority
        : "Normal";

      // Find all admins
      const admins = await User.find({ role: "admin" });

      if (!admins.length) {
        return res.status(404).json({
          message: "No hostel administrator account was found.",
        });
      }

      const student = await User.findById(req.user._id);

      if (!student) {
        return res.status(404).json({
          message: "Student account not found.",
        });
      }

      const notificationTitle = `Student Message: ${cleanSubject}`;

      const notificationMessage =
        `Student: ${student.name}\n` +
        `Email: ${student.email}\n` +
        `Priority: ${selectedPriority}\n\n` +
        `Message:\n${cleanMessage}`;

      // Create notifications for every admin
      await Notification.insertMany(
        admins.map((admin) => ({
          recipient: admin._id,
          sender: student._id,
          type: "message",
          title: notificationTitle,
          message: notificationMessage,
          relatedId: student._id,
        }))
      );

      // Send email notification to admins
      await Promise.all(
        admins.map((admin) =>
          sendNotificationEmail({
            recipient: admin,
            title: notificationTitle,
            message: notificationMessage,
          })
        )
      );

      res.status(201).json({
        success: true,
        message: "Your message has been sent to the hostel administration.",
      });
    } catch (error) {
      console.error("Contact admin error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to send message to hostel administration.",
        error: error.message,
      });
    }
  }
);

module.exports = router;