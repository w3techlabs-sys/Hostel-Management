const express = require("express");
const bcrypt = require("bcryptjs");

const User = require("../models/User");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// =====================================================
// VALIDATION HELPERS
// =====================================================

const validatePassword = (password) =>
  password &&
  password.length >= 8 &&
  /[A-Z]/.test(password) &&
  /[a-z]/.test(password) &&
  /[0-9]/.test(password) &&
  /[!@#$%^&*(),.?":{}|<>]/.test(password);

const validatePhone = (phone) => /^[6-9][0-9]{9}$/.test(phone);

// =====================================================
// GET ALL USERS
// Admin and Staff can view user information.
// Password is never returned.
// =====================================================

router.get("/", protect, authorize("admin", "staff"), async (req, res) => {
  try {
    const users = await User.find()
      .select(
        "name email role phone emergencyContact roomNumber checkInDate checkOutDate createdAt",
      )
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    console.error("Get users error:", error);

    res.status(500).json({
      message: "Failed to fetch users",
    });
  }
});

// =====================================================
// CREATE STAFF ACCOUNT
// Only Admin can create a staff account.
// =====================================================

router.post("/staff", protect, authorize("admin"), async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        message: "Name, email, password and phone number are required.",
      });
    }

    const cleanName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

    if (cleanName.length < 2) {
      return res.status(400).json({
        message: "Name must contain at least 2 characters.",
      });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters and contain uppercase, lowercase, number and special character.",
      });
    }

    if (!validatePhone(normalizedPhone)) {
      return res.status(400).json({
        message: "Enter a valid 10-digit Indian mobile number.",
      });
    }

    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(400).json({
        message: "An account already exists with this email address.",
      });
    }

    if (await User.findOne({ phone: normalizedPhone })) {
      return res.status(400).json({
        message: "An account already exists with this phone number.",
      });
    }

    const staff = await User.create({
      name: cleanName,
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      role: "staff",
      phone: normalizedPhone,
    });

    res.status(201).json({
      message: "Staff account created successfully",
      user: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        phone: staff.phone,
      },
    });
  } catch (error) {
    console.error("Create staff error:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: error.keyPattern?.email
          ? "An account already exists with this email address."
          : "An account already exists with this phone number.",
      });
    }

    res.status(500).json({
      message: "Failed to create staff account",
      error: error.message,
    });
  }
});

// =====================================================
// CHANGE USER ROLE
// Only Admin can change roles.
// =====================================================

router.put("/:id/role", protect, authorize("admin"), async (req, res) => {
  try {
    const { role } = req.body;

    if (!["admin", "staff", "student"].includes(role)) {
      return res.status(400).json({
        message: "Role must be admin, staff or student",
      });
    }

    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({
        message: "You cannot change your own role",
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.role = role;

    // Only students can have room allocation information.
    if (role !== "student") {
      user.roomNumber = "";
      user.checkInDate = null;
      user.checkOutDate = null;
    }

    await user.save();

    res.json({
      message: "User role updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        roomNumber: user.roomNumber,
      },
    });
  } catch (error) {
    console.error("Role update error:", error);

    res.status(500).json({
      message: "Failed to update user role",
    });
  }
});

// =====================================================
// DELETE USER
// Only Admin can delete users.
// =====================================================

router.delete("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({
        message: "You cannot delete your own account",
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.role === "student" && user.roomNumber) {
      return res.status(400).json({
        message: "Cannot delete a resident who is currently assigned to a room",
      });
    }

    await user.deleteOne();

    res.json({
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete user error:", error);

    res.status(500).json({
      message: "Failed to delete user",
    });
  }
});

module.exports = router;