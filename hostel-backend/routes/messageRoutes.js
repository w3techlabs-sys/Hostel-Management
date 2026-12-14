const express = require("express");

const User = require("../models/User");
const Message = require("../models/Message");
const Notification = require("../models/Notification");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// =====================================================
// GET USERS I CAN CONTACT
// =====================================================

router.get("/contacts", protect, async (req, res) => {
  try {
    let allowedRoles = [];

    // STUDENT
    // Student can contact Admin.
    if (req.user.role === "student") {
      allowedRoles = ["admin"];
    }

    // STAFF
    // Staff should NOT initiate a conversation.
    // Therefore, we don't show Admin/Student as selectable contacts.
    else if (req.user.role === "staff") {
      allowedRoles = [];
    }

    // ADMIN
    // Admin can contact Student and Staff.
    else if (req.user.role === "admin") {
      allowedRoles = ["student", "staff"];
    }

    const users = await User.find({
      role: { $in: allowedRoles },
    }).select("name email phone role roomNumber");

    res.json(users);
  } catch (error) {
    console.error("Get contacts error:", error);

    res.status(500).json({
      message: "Failed to get contacts",
      error: error.message,
    });
  }
});

// =====================================================
// SEND MESSAGE
// =====================================================

router.post("/send", protect, async (req, res) => {
  try {
    const { recipientId, subject, message, type } = req.body;

    // =================================================
    // BASIC VALIDATION
    // =================================================

    if (!recipientId || !message) {
      return res.status(400).json({
        message: "Recipient and message are required",
      });
    }

    // =================================================
    // PREVENT SELF MESSAGE
    // =================================================

    if (recipientId.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot send a message to yourself",
      });
    }

    // =================================================
    // FIND RECIPIENT
    // =================================================

    const recipient = await User.findById(recipientId);

    if (!recipient) {
      return res.status(404).json({
        message: "Recipient not found",
      });
    }

    // =================================================
    // ROLE-BASED COMMUNICATION RULES
    // =================================================

    let allowed = false;

    // -------------------------------------------------
    // STUDENT
    // -------------------------------------------------
    // Student can start a conversation with Admin.

    if (req.user.role === "student") {
      allowed = recipient.role === "admin";
    }

    // -------------------------------------------------
    // ADMIN
    // -------------------------------------------------
    // Admin can message Student or Staff.
    else if (req.user.role === "admin") {
      allowed = ["student", "staff"].includes(recipient.role);
    }

    // -------------------------------------------------
    // STAFF
    // -------------------------------------------------
    // Staff CANNOT start a conversation.
    //
    // Staff can reply to Admin ONLY if Admin has
    // previously messaged this Staff member.
    // -------------------------------------------------
    else if (req.user.role === "staff") {
      if (recipient.role === "admin") {
        const adminAlreadyContactedStaff = await Message.exists({
          sender: recipient._id,
          recipient: req.user._id,
        });

        allowed = !!adminAlreadyContactedStaff;
      } else {
        allowed = false;
      }
    }

    // =================================================
    // BLOCK UNAUTHORIZED MESSAGE
    // =================================================

    if (!allowed) {
      return res.status(403).json({
        message:
          "You are not allowed to start this conversation. Please wait for the appropriate user to contact you first.",
      });
    }

    // =================================================
    // MESSAGE TYPE
    // =================================================

    const messageType = ["normal", "emergency", "leave-request"].includes(type)
      ? type
      : "normal";

    // =================================================
    // CREATE MESSAGE
    // =================================================

    const newMessage = new Message({
      sender: req.user._id,
      recipient: recipient._id,
      subject: subject || "",
      message,
      type: messageType,
    });

    await newMessage.save();

    // =================================================
    // CREATE NOTIFICATION
    // =================================================

    let notificationTitle = "New message";

    if (messageType === "emergency") {
      notificationTitle = "🚨 Emergency message";
    }

    if (messageType === "leave-request") {
      notificationTitle = "Leave / Checkout request";
    }

    await Notification.create({
      recipient: recipient._id,
      sender: req.user._id,

      type:
        messageType === "emergency"
          ? "emergency"
          : messageType === "leave-request"
            ? "check-out-request"
            : "message",

      title: notificationTitle,

      message: `${req.user.name}: ${message}`,

      relatedId: newMessage._id,
    });

    // =================================================
    // RETURN POPULATED MESSAGE
    // =================================================

    const populatedMessage = await Message.findById(newMessage._id)
      .populate("sender", "name email role")
      .populate("recipient", "name email role");

    res.status(201).json({
      message: "Message sent successfully",
      data: populatedMessage,
    });
  } catch (error) {
    console.error("Send message error:", error);

    res.status(500).json({
      message: "Failed to send message",
      error: error.message,
    });
  }
});

// =====================================================
// GET MY RECEIVED MESSAGES
// =====================================================

router.get("/received", protect, async (req, res) => {
  try {
    const messages = await Message.find({
      recipient: req.user._id,
    })
      .populate("sender", "name email phone role roomNumber")
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    console.error("Get received messages error:", error);

    res.status(500).json({
      message: "Failed to get received messages",
      error: error.message,
    });
  }
});

// =====================================================
// GET MY SENT MESSAGES
// =====================================================

router.get("/sent", protect, async (req, res) => {
  try {
    const messages = await Message.find({
      sender: req.user._id,
    })
      .populate("recipient", "name email phone role roomNumber")
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    console.error("Get sent messages error:", error);

    res.status(500).json({
      message: "Failed to get sent messages",
      error: error.message,
    });
  }
});

// =====================================================
// GET CONVERSATION
// =====================================================

router.get("/conversation/:userId", protect, async (req, res) => {
  try {
    const otherUser = await User.findById(req.params.userId);

    if (!otherUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const messages = await Message.find({
      $or: [
        {
          sender: req.user._id,
          recipient: otherUser._id,
        },
        {
          sender: otherUser._id,
          recipient: req.user._id,
        },
      ],
    })
      .populate("sender", "name email role")
      .populate("recipient", "name email role")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    console.error("Get conversation error:", error);

    res.status(500).json({
      message: "Failed to get conversation",
      error: error.message,
    });
  }
});

// =====================================================
// MARK MESSAGE AS READ
// =====================================================

router.put("/:id/read", protect, async (req, res) => {
  try {
    const message = await Message.findOneAndUpdate(
      {
        _id: req.params.id,
        recipient: req.user._id,
      },
      {
        isRead: true,
      },
      {
        new: true,
      },
    );

    if (!message) {
      return res.status(404).json({
        message: "Message not found",
      });
    }

    res.json(message);
  } catch (error) {
    console.error("Mark message read error:", error);

    res.status(500).json({
      message: "Failed to mark message as read",
    });
  }
});

// =====================================================
// DELETE MY MESSAGE
// =====================================================

router.delete("/:id", protect, async (req, res) => {
  try {
    const message = await Message.findOne({
      _id: req.params.id,
      sender: req.user._id,
    });

    if (!message) {
      return res.status(404).json({
        message: "Message not found or you are not allowed to delete it",
      });
    }

    await Message.deleteOne({
      _id: message._id,
    });

    // =================================================
    // REMOVE RELATED NOTIFICATION
    // =================================================

    try {
      await Notification.deleteMany({
        relatedId: message._id,
      });
    } catch (notificationError) {
      console.error(
        "Failed to remove related notification:",
        notificationError,
      );
    }

    res.json({
      message: "Message deleted successfully",
      messageId: message._id,
    });
  } catch (error) {
    console.error("Delete message error:", error);

    res.status(500).json({
      message: "Failed to delete message",
      error: error.message,
    });
  }
});

module.exports = router;
