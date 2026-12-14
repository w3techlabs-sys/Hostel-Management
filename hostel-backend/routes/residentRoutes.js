    const express = require("express");
    const User = require("../models/User");
    const { protect, authorize } = require("../middleware/authMiddleware");

    const router = express.Router();

    // GET ALL RESIDENTS
    router.get("/", protect, authorize("admin", "staff"), async (req, res) => {
    try {
        const residents = await User.find({ role: "student" })
        .select(
            "name email phone emergencyContact roomNumber checkInDate checkOutDate createdAt",
        )
        .sort({ name: 1 });

        res.json(residents);
    } catch (error) {
        console.error("Get residents error:", error);
        res.status(500).json({
        message: "Failed to get residents",
        });
    }
    });

    // GET SINGLE RESIDENT
    router.get("/:id", protect, authorize("admin", "staff"), async (req, res) => {
    try {
        const resident = await User.findOne({
        _id: req.params.id,
        role: "student",
        }).select(
        "name email phone emergencyContact roomNumber checkInDate checkOutDate createdAt",
        );

        if (!resident) {
        return res.status(404).json({
            message: "Resident not found",
        });
        }

        res.json(resident);
    } catch (error) {
        console.error("Get resident error:", error);
        res.status(500).json({
        message: "Failed to get resident",
        });
    }
    });

    // UPDATE RESIDENT INFORMATION
    router.put("/:id", protect, authorize("admin", "staff"), async (req, res) => {
    try {
        const {
        name,
        phone,
        emergencyContact,
        roomNumber,
        checkInDate,
        checkOutDate,
        } = req.body;

        const resident = await User.findOne({
        _id: req.params.id,
        role: "student",
        });

        if (!resident) {
        return res.status(404).json({
            message: "Resident not found",
        });
        }

        if (name !== undefined) {
        if (name.trim().length < 2) {
            return res.status(400).json({
            message: "Name must contain at least 2 characters",
            });
        }
        resident.name = name.trim();
        }

        if (phone !== undefined) {
        resident.phone = phone.trim();
        }

        if (emergencyContact !== undefined) {
        resident.emergencyContact = emergencyContact.trim();
        }

        if (roomNumber !== undefined) {
        resident.roomNumber = roomNumber.trim();
        }

        if (checkInDate !== undefined) {
        resident.checkInDate = checkInDate || null;
        }

        if (checkOutDate !== undefined) {
        resident.checkOutDate = checkOutDate || null;
        }

        await resident.save();

        res.json({
        message: "Resident information updated successfully",
        resident,
        });
    } catch (error) {
        console.error("Update resident error:", error);

        if (error.code === 11000) {
        return res.status(400).json({
            message: "Phone number already belongs to another account",
        });
        }

        res.status(500).json({
        message: "Failed to update resident",
        });
    }
    });

    module.exports = router;
