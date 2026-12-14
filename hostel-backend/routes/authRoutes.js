const express = require("express");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Notification = require("../models/Notification");

const { protect, authorize } = require("../middleware/authMiddleware");

const {
  sendEmail,
  sendNotificationEmail,
} = require("../services/notificationService");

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
// CHECK EMAIL AVAILABILITY
// =====================================================

router.get("/check-email", async (req, res) => {
  try {
    const email = String(req.query.email || "")
      .trim()
      .toLowerCase();

    if (!email) {
      return res.json({
        exists: false,
      });
    }

    const existingUser = await User.findOne({
      email,
    }).select("_id");

    res.json({
      exists: Boolean(existingUser),
    });
  } catch (error) {
    console.error("Check email error:", error);

    res.status(500).json({
      message: "Unable to check email availability.",
    });
  }
});

// =====================================================
// CHECK PHONE AVAILABILITY
// =====================================================

router.get("/check-phone", async (req, res) => {
  try {
    const phone = String(req.query.phone || "").trim();

    if (!phone) {
      return res.json({
        exists: false,
      });
    }

    const existingUser = await User.findOne({
      phone,
    }).select("_id");

    res.json({
      exists: Boolean(existingUser),
    });
  } catch (error) {
    console.error("Check phone error:", error);

    res.status(500).json({
      message: "Unable to check phone number availability.",
    });
  }
});

// =====================================================
// PUBLIC REGISTER
// PUBLIC REGISTRATION CREATES STUDENT ONLY
// =====================================================

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // -------------------------------------------------
    // REQUIRED FIELDS
    // -------------------------------------------------

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        message: "Name, email, password and phone number are required.",
      });
    }

    const cleanName = String(name).trim();

    const normalizedEmail = String(email).trim().toLowerCase();

    const normalizedPhone = String(phone).trim();

    // -------------------------------------------------
    // VALIDATE NAME
    // -------------------------------------------------

    if (cleanName.length < 2) {
      return res.status(400).json({
        message: "Name must contain at least 2 characters.",
      });
    }

    // -------------------------------------------------
    // VALIDATE PASSWORD
    // -------------------------------------------------

    if (!validatePassword(password)) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters and contain 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character.",
      });
    }

    // -------------------------------------------------
    // VALIDATE PHONE
    // -------------------------------------------------

    if (!validatePhone(normalizedPhone)) {
      return res.status(400).json({
        message: "Enter a valid 10-digit Indian mobile number.",
      });
    }

    // -------------------------------------------------
    // CHECK DUPLICATE EMAIL
    // -------------------------------------------------

    const existingEmail = await User.findOne({
      email: normalizedEmail,
    });

    if (existingEmail) {
      return res.status(400).json({
        message: "An account already exists with this email address.",
      });
    }

    // -------------------------------------------------
    // CHECK DUPLICATE PHONE
    // -------------------------------------------------

    const existingPhone = await User.findOne({
      phone: normalizedPhone,
    });

    if (existingPhone) {
      return res.status(400).json({
        message: "An account already exists with this phone number.",
      });
    }

    // -------------------------------------------------
    // ALWAYS CREATE STUDENT
    // -------------------------------------------------

    const user = await User.create({
      name: cleanName,
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      role: "student",
      phone: normalizedPhone,
    });

    // -------------------------------------------------
    // FIND ADMINS
    // -------------------------------------------------

    const admins = await User.find({
      role: "admin",
    }).select("name email");

    // -------------------------------------------------
    // STUDENT REGISTRATION NOTIFICATION
    // -------------------------------------------------

    const notificationTitle = "New Student Registration";

    const notificationMessage =
      `New student registration: ${cleanName}. ` +
      `Email: ${normalizedEmail}. ` +
      `Phone: ${normalizedPhone}. ` +
      `The student is waiting for room allocation/check-in.`;

    // -------------------------------------------------
    // CREATE ADMIN NOTIFICATIONS
    // -------------------------------------------------

    if (admins.length) {
      await Notification.insertMany(
        admins.map((admin) => ({
          recipient: admin._id,
          type: "registration",
          title: notificationTitle,
          message: notificationMessage,
          relatedId: user._id,
        })),
      );

      // -------------------------------------------------
      // SEND EMAIL TO ADMINS
      // -------------------------------------------------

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

    // -------------------------------------------------
    // RESPONSE
    // -------------------------------------------------

    res.status(201).json({
      message:
        "Student account registered successfully. The admin has been notified.",
    });
  } catch (error) {
    console.error("Register error:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: error.keyPattern?.email
          ? "An account already exists with this email address."
          : error.keyPattern?.phone
            ? "An account already exists with this phone number."
            : "An account with these details already exists.",
      });
    }

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
});

// =====================================================
// LOGIN
// =====================================================

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({
        message: "Invalid Credentials",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET || "secretkey",
      {
        expiresIn: "1d",
      },
    );

    res.json({
      token,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        roomNumber: user.roomNumber,
        phone: user.phone,
        emergencyContact: user.emergencyContact,
        checkInDate: user.checkInDate,
        checkOutDate: user.checkOutDate,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
});

// =====================================================
// FORGOT PASSWORD - STEP 1: SEND RESET CODE
// =====================================================

const RESET_CODE_TTL_MS = 15 * 60 * 1000;
const RESET_CODE_MAX_ATTEMPTS = 5;

const hashResetCode = (code) =>
  crypto.createHash("sha256").update(String(code)).digest("hex");

router.post("/forgot-password", async (req, res) => {
  const genericMessage =
    "If an account exists for this email, a 6-digit reset code has been sent to it.";

  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();

    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    const user = await User.findOne({ email });

    // Same answer whether or not the account exists, so this
    // endpoint can't be used to discover registered emails.
    if (!user) {
      return res.json({ message: genericMessage });
    }

    const code = String(crypto.randomInt(100000, 1000000));

    user.resetPasswordToken = hashResetCode(code);
    user.resetPasswordExpires = new Date(Date.now() + RESET_CODE_TTL_MS);
    user.resetPasswordAttempts = 0;

    await user.save();

    const sent = await sendEmail({
      to: user.email,
      subject: "Your Hostel Hub password reset code",
      text: `Your password reset code is ${code}. It expires in 15 minutes. If you did not request this, ignore this email.`,
      html: `<p>Your password reset code is:</p><h2 style="letter-spacing:4px">${code}</h2><p>It expires in 15 minutes. If you did not request this, ignore this email.</p>`,
    });

    if (!sent) {
      // No email service configured (RESEND_API_KEY empty):
      // print the code in the server terminal for local testing.
      console.log(
        `[DEV] Password reset code for ${user.email}: ${code} (expires in 15 min)`,
      );
    }

    res.json({ message: genericMessage });
  } catch (error) {
    console.error("Forgot password error:", error);

    res.status(500).json({ message: "Server error" });
  }
});

// =====================================================
// FORGOT PASSWORD - STEP 2: VERIFY CODE AND RESET
// =====================================================

router.post("/reset-password", async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;

    if (!email || !code || !newPassword) {
      return res.status(400).json({
        message: "Email, reset code and new password are required.",
      });
    }

    if (!validatePassword(newPassword)) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters and contain 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character.",
      });
    }

    const user = await User.findOne({
      email: String(email).trim().toLowerCase(),
    });

    const invalidMessage = "Invalid or expired reset code.";

    if (
      !user ||
      !user.resetPasswordToken ||
      !user.resetPasswordExpires ||
      user.resetPasswordExpires.getTime() < Date.now()
    ) {
      return res.status(400).json({ message: invalidMessage });
    }

    if ((user.resetPasswordAttempts || 0) >= RESET_CODE_MAX_ATTEMPTS) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      user.resetPasswordAttempts = 0;
      await user.save();

      return res.status(400).json({
        message: "Too many wrong attempts. Please request a new code.",
      });
    }

    const expected = Buffer.from(user.resetPasswordToken, "hex");
    const given = Buffer.from(hashResetCode(String(code).trim()), "hex");

    if (!crypto.timingSafeEqual(expected, given)) {
      user.resetPasswordAttempts = (user.resetPasswordAttempts || 0) + 1;
      await user.save();

      return res.status(400).json({ message: invalidMessage });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.resetPasswordAttempts = 0;

    await user.save();

    res.json({
      message: "Password changed successfully. You can now log in.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
});

// =====================================================
// GET CURRENT USER
// =====================================================

router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      user,
    });
  } catch (error) {
    console.error("Profile fetch error:", error);

    res.status(500).json({
      message: "Failed to fetch profile",
    });
  }
});

// =====================================================
// UPDATE PROFILE
// =====================================================

router.put("/me", protect, async (req, res) => {
  try {
    const { name, phone, emergencyContact } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (name !== undefined) {
      const cleanName = String(name).trim();

      if (cleanName.length < 2) {
        return res.status(400).json({
          message: "Name must contain at least 2 characters.",
        });
      }

      user.name = cleanName;
    }

    if (phone !== undefined) {
      const cleanPhone = String(phone).trim();

      if (!validatePhone(cleanPhone)) {
        return res.status(400).json({
          message: "Enter a valid 10-digit Indian mobile number.",
        });
      }

      const existingPhone = await User.findOne({
        phone: cleanPhone,
        _id: {
          $ne: user._id,
        },
      });

      if (existingPhone) {
        return res.status(400).json({
          message: "An account already exists with this phone number.",
        });
      }

      user.phone = cleanPhone;
    }

    if (emergencyContact !== undefined) {
      user.emergencyContact = String(emergencyContact).trim();
    }

    await user.save();

    const updatedUser = await User.findById(user._id).select("-password");

    res.json({
      message: "Profile updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Profile update error:", error);

    res.status(500).json({
      message: "Failed to update profile",
      error: error.message,
    });
  }
});

// =====================================================
// GET RESIDENTS
// =====================================================

router.get(
  "/residents",
  protect,
  authorize("admin", "staff"),
  async (req, res) => {
    try {
      const residents = await User.find({
        role: "student",
      })
        .select(
          "name email phone emergencyContact roomNumber checkInDate checkOutDate",
        )
        .sort({
          createdAt: -1,
        });

      res.json(residents);
    } catch (error) {
      console.error("Get residents error:", error);

      res.status(500).json({
        message: "Failed to fetch residents",
      });
    }
  },
);

module.exports = router;
