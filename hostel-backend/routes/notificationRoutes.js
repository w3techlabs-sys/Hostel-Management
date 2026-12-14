const express = require("express");
const Notification = require("../models/Notification");
const Message = require("../models/Message");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// =====================================================
// GET MY NOTIFICATIONS
// =====================================================

router.get("/", protect, async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user._id,
    })
      .populate("sender", "name email role")
      .sort({ createdAt: -1 });

    res.json(notifications);
  } catch (error) {
    console.error("Get notifications error:", error);

    res.status(500).json({
      message: "Failed to get notifications",
      error: error.message,
    });
  }
});

// =====================================================
// GET UNREAD COUNT
// =====================================================

router.get("/unread-count", protect, async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false,
    });

    res.json({
      count,
    });
  } catch (error) {
    console.error("Unread notification count error:", error);

    res.status(500).json({
      message: "Failed to get unread count",
    });
  }
});

// =====================================================
// MARK ONE NOTIFICATION AS READ
// =====================================================

router.put("/:id/read", protect, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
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

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    res.json(notification);
  } catch (error) {
    console.error("Mark notification read error:", error);

    res.status(500).json({
      message: "Failed to update notification",
    });
  }
});

// =====================================================
// MARK ALL NOTIFICATIONS + RECEIVED MESSAGES AS READ
// =====================================================

router.put("/read-all", protect, async (req, res) => {
  try {
    // =================================================
    // MARK ALL USER NOTIFICATIONS AS READ
    // =================================================

    await Notification.updateMany(
      {
        recipient: req.user._id,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
        },
      },
    );

    // =================================================
    // MARK ALL RECEIVED MESSAGES AS READ
    // =================================================

    await Message.updateMany(
      {
        recipient: req.user._id,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
        },
      },
    );

    // =================================================
    // RESPONSE
    // =================================================

    res.json({
      message: "All notifications and messages marked as read",
    });
  } catch (error) {
    console.error("Mark all notifications and messages read error:", error);

    res.status(500).json({
      message: "Failed to mark notifications and messages as read",
      error: error.message,
    });
  }
});

module.exports = router;
