const express = require("express");

const router = express.Router();

const Complaint = require("../models/Complaint");
const User = require("../models/User");
const Notification = require("../models/Notification");

const { protect, authorize } = require("../middleware/authMiddleware");
const { sendNotificationEmail } = require("../services/notificationService");

// =====================================================
// POPULATE COMPLAINT DATA
// =====================================================

const populateComplaint = (query) =>
  query
    .populate("student", "name email roomNumber")
    .populate("assignedStaff", "name email");

// =====================================================
// GET COMPLAINTS
//
// Admin  -> all complaints
// Staff  -> only complaints assigned to that staff member
// =====================================================

router.get("/", protect, authorize("admin", "staff"), async (req, res) => {
  try {
    let query = {};

    if (req.user.role === "staff") {
      query.assignedStaff = req.user._id;
    }

    const complaints = await populateComplaint(
      Complaint.find(query).sort({ createdAt: -1 }),
    );

    res.json(complaints);
  } catch (err) {
    console.error("Get complaints error:", err);

    res.status(500).json({
      message: err.message,
    });
  }
});

// =====================================================
// GET MY COMPLAINTS
// Student can view only their complaints
// =====================================================

router.get("/my", protect, authorize("student"), async (req, res) => {
  try {
    const complaints = await populateComplaint(
      Complaint.find({
        student: req.user._id,
      }).sort({ createdAt: -1 }),
    );

    res.json(complaints);
  } catch (err) {
    console.error("Get my complaints error:", err);

    res.status(500).json({
      message: err.message,
    });
  }
});

// =====================================================
// GET STAFF LIST
// Admin only
// =====================================================

router.get("/staff", protect, authorize("admin"), async (req, res) => {
  try {
    const staff = await User.find({
      role: "staff",
    }).select("name email");

    res.json(staff);
  } catch (err) {
    console.error("Get staff error:", err);

    res.status(500).json({
      message: err.message,
    });
  }
});

// =====================================================
// CREATE COMPLAINT
// Student creates a complaint
// Student MUST have a room allocated
// Notify all Admins
// =====================================================

router.post("/create", protect, authorize("student"), async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        message: "Title, description and category are required",
      });
    }

    // =====================================================
    // CHECK STUDENT ROOM ALLOCATION
    // =====================================================

    const student = await User.findById(req.user._id).select(
      "name email roomNumber role",
    );

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    if (!student.roomNumber?.toString().trim()) {
      return res.status(400).json({
        message:
          "Cannot raise a maintenance complaint. You must be assigned a room first.",
      });
    }

    // =====================================================
    // VALIDATE CATEGORY
    // =====================================================

    const allowedCategories = [
      "Electrical",
      "Plumbing",
      "Cleaning",
      "Furniture",
      "Internet",
      "Water",
      "Other",
    ];

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        message: "Invalid complaint category",
      });
    }

    // =====================================================
    // VALIDATE PRIORITY
    // =====================================================

    const allowedPriorities = ["Low", "Medium", "High", "Urgent"];

    const complaintPriority = priority || "Medium";

    if (!allowedPriorities.includes(complaintPriority)) {
      return res.status(400).json({
        message: "Invalid complaint priority",
      });
    }

    // =====================================================
    // CREATE COMPLAINT
    // =====================================================

    const complaint = await Complaint.create({
      student: req.user._id,
      title: title.trim(),
      description: description.trim(),
      category,
      priority: complaintPriority,
    });

    // =====================================================
    // NOTIFY ADMINS
    // =====================================================

    const admins = await User.find({
      role: "admin",
    }).select("name email");

    if (admins.length) {
      const notificationTitle = "New Complaint Raised";

      const notificationMessage =
        `New complaint raised by ${student.name || "Student"}. ` +
        `Title: ${complaint.title}. ` +
        `Category: ${complaint.category}. ` +
        `Priority: ${complaint.priority}. ` +
        `The complaint is waiting for staff assignment.`;

      await Notification.insertMany(
        admins.map((admin) => ({
          recipient: admin._id,
          sender: req.user._id,
          type: "complaint",
          title: notificationTitle,
          message: notificationMessage,
          relatedId: complaint._id,
        })),
      );

      await Promise.all(
        admins.map((admin) =>
          sendNotificationEmail({
            recipient: admin,
            title: notificationTitle,
            message: notificationMessage,
          }),
        ),
      );
    }

    // =====================================================
    // RETURN CREATED COMPLAINT
    // =====================================================

    const populatedComplaint = await populateComplaint(
      Complaint.findById(complaint._id),
    );

    res.status(201).json({
      message: "Complaint submitted successfully",
      complaint: populatedComplaint,
    });
  } catch (err) {
    console.error("Create complaint error:", err);

    res.status(500).json({
      message: err.message,
    });
  }
});

// =====================================================
// UPDATE COMPLAINT STATUS
//
// Admin -> any complaint
// Staff -> only assigned complaint
// =====================================================

router.put(
  "/:id/status",
  protect,
  authorize("admin", "staff"),
  async (req, res) => {
    try {
      const allowedStatuses = ["Pending", "In Progress", "Resolved"];

      const newStatus = req.body.status;

      if (!allowedStatuses.includes(newStatus)) {
        return res.status(400).json({
          message: "Invalid complaint status",
        });
      }

      const existingComplaint = await Complaint.findById(req.params.id);

      if (!existingComplaint) {
        return res.status(404).json({
          message: "Complaint not found",
        });
      }

      if (
        req.user.role === "staff" &&
        existingComplaint.assignedStaff?.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          message: "You can update only complaints assigned to you.",
        });
      }

      const oldStatus = existingComplaint.status;

      existingComplaint.status = newStatus;

      await existingComplaint.save();

      const complaint = await populateComplaint(
        Complaint.findById(existingComplaint._id),
      );

      const admins = await User.find({
        role: "admin",
      }).select("name email");

      const notificationTitle =
        newStatus === "Resolved"
          ? "Complaint Resolved"
          : "Complaint Status Updated";

      const notificationMessage =
        `Complaint "${complaint.title}" for ${
          complaint.student?.name || "Student"
        } ` + `has changed from ${oldStatus} to ${newStatus}.`;

      if (complaint.student?._id) {
        await Notification.create({
          recipient: complaint.student._id,
          sender: req.user._id,
          type: "complaint",
          title: notificationTitle,
          message: notificationMessage,
          relatedId: complaint._id,
        });
      }

      if (admins.length) {
        const adminNotifications = admins
          .filter((admin) => admin._id.toString() !== req.user._id.toString())
          .map((admin) => ({
            recipient: admin._id,
            sender: req.user._id,
            type: "complaint",
            title: notificationTitle,
            message: notificationMessage,
            relatedId: complaint._id,
          }));

        if (adminNotifications.length) {
          await Notification.insertMany(adminNotifications);
        }
      }

      if (complaint.student?.email) {
        await sendNotificationEmail({
          recipient: complaint.student,
          title: notificationTitle,
          message: notificationMessage,
        });
      }

      await Promise.all(
        admins
          .filter((admin) => admin._id.toString() !== req.user._id.toString())
          .map((admin) =>
            sendNotificationEmail({
              recipient: admin,
              title: notificationTitle,
              message: notificationMessage,
            }),
          ),
      );

      res.json(complaint);
    } catch (err) {
      console.error("Update complaint status error:", err);

      res.status(500).json({
        message: err.message,
      });
    }
  },
);

// =====================================================
// UPDATE COMPLAINT PRIORITY
//
// Admin -> any complaint
// Staff -> only assigned complaint
// =====================================================

router.put(
  "/:id/priority",
  protect,
  authorize("admin", "staff"),
  async (req, res) => {
    try {
      const allowedPriorities = ["Low", "Medium", "High", "Urgent"];

      const newPriority = req.body.priority;

      if (!allowedPriorities.includes(newPriority)) {
        return res.status(400).json({
          message: "Invalid complaint priority",
        });
      }

      const existingComplaint = await Complaint.findById(req.params.id);

      if (!existingComplaint) {
        return res.status(404).json({
          message: "Complaint not found",
        });
      }

      if (
        req.user.role === "staff" &&
        existingComplaint.assignedStaff?.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          message: "You can update only complaints assigned to you.",
        });
      }

      existingComplaint.priority = newPriority;

      await existingComplaint.save();

      const complaint = await populateComplaint(
        Complaint.findById(existingComplaint._id),
      );

      res.json(complaint);
    } catch (err) {
      console.error("Update complaint priority error:", err);

      res.status(500).json({
        message: err.message,
      });
    }
  },
);

// =====================================================
// ASSIGN COMPLAINT TO STAFF
// Admin only
// =====================================================

router.put("/:id/assign", protect, authorize("admin"), async (req, res) => {
  try {
    const { staffId } = req.body;

    if (!staffId) {
      return res.status(400).json({
        message: "Staff ID is required",
      });
    }

    const staff = await User.findOne({
      _id: staffId,
      role: "staff",
    }).select("name email");

    if (!staff) {
      return res.status(404).json({
        message: "Staff member not found",
      });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      {
        assignedStaff: staff._id,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found",
      });
    }

    const populatedComplaint = await populateComplaint(
      Complaint.findById(complaint._id),
    );

    const notificationTitle = "New Complaint Assigned";

    const notificationMessage =
      `A maintenance complaint has been assigned to you. ` +
      `Title: ${populatedComplaint.title}. ` +
      `Category: ${populatedComplaint.category}. ` +
      `Priority: ${populatedComplaint.priority}. ` +
      `Resident: ${populatedComplaint.student?.name || "Student"}.`;

    await Notification.create({
      recipient: staff._id,
      sender: req.user._id,
      type: "complaint",
      title: notificationTitle,
      message: notificationMessage,
      relatedId: populatedComplaint._id,
    });

    await sendNotificationEmail({
      recipient: staff,
      title: notificationTitle,
      message: notificationMessage,
    });

    res.json(populatedComplaint);
  } catch (err) {
    console.error("Assign complaint error:", err);

    res.status(500).json({
      message: err.message,
    });
  }
});

module.exports = router;
