const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware");
const Room = require("../models/Room");
const User = require("../models/User");

const router = express.Router();

// CREATE ROOM
router.post("/", protect, authorize("admin", "staff"), async (req, res) => {
  try {
    const { roomNumber, capacity, type, rentPerMonth } = req.body;

    if (!roomNumber || !capacity || !rentPerMonth)
      return res
        .status(400)
        .json({ message: "Room number, capacity and rent are required" });

    const room = await Room.create({
      roomNumber: roomNumber.trim(),
      capacity: Number(capacity),
      type: type || "Non-AC",
      rentPerMonth: Number(rentPerMonth),
      occupied: 0,
      status: "Available",
    });

    res.status(201).json(room);
  } catch (err) {
    res.status(400).json({
      message: err.code === 11000 ? "Room number already exists" : err.message,
    });
  }
});

// GET ALL ROOMS
router.get("/", protect, async (req, res) => {
  try {
    res.json(await Room.find().sort({ roomNumber: 1 }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET SINGLE ROOM
router.get("/:id", protect, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: "Room not found" });
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CHECK-IN
router.post(
  "/:id/check-in",
  protect,
  authorize("admin", "staff"),
  async (req, res) => {
    try {
      const { email } = req.body;
      const room = await Room.findById(req.params.id);
      const resident = await User.findOne({
        email: email?.trim().toLowerCase(),
      });

      if (!room) return res.status(404).json({ message: "Room not found" });
      if (!resident)
        return res.status(404).json({ message: "Resident not found" });
      if (resident.role !== "student")
        return res
          .status(400)
          .json({ message: "Only students can be checked in" });
      if (room.status === "Maintenance")
        return res.status(400).json({ message: "Room is under maintenance" });
      if (room.occupied >= room.capacity)
        return res.status(400).json({ message: "Room is full" });
      if (resident.roomNumber)
        return res
          .status(400)
          .json({
            message: `Resident already has room ${resident.roomNumber}`,
          });

      resident.roomNumber = room.roomNumber;
      resident.checkInDate = new Date();
      resident.checkOutDate = null;
      await resident.save();

      room.occupied++;
      room.status = room.occupied >= room.capacity ? "Full" : "Available";
      await room.save();

      res.json({ message: "Resident checked in successfully", room, resident });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },
);

// CHECK-OUT
router.post(
  "/check-out",
  protect,
  authorize("admin", "staff"),
  async (req, res) => {
    try {
      const resident = await User.findOne({
        email: req.body.email?.trim().toLowerCase(),
        role: "student",
      });

      if (!resident)
        return res.status(404).json({ message: "Resident not found" });
      if (!resident.roomNumber)
        return res.status(400).json({ message: "Resident has no room" });

      const room = await Room.findOne({ roomNumber: resident.roomNumber });

      if (room) {
        room.occupied = Math.max(0, room.occupied - 1);
        room.status = room.occupied >= room.capacity ? "Full" : "Available";
        await room.save();
      }

      resident.roomNumber = "";
      resident.checkOutDate = new Date();
      await resident.save();

      res.json({ message: "Resident checked out successfully", resident });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },
);

// GET RESIDENT
router.get(
  "/resident/:email",
  protect,
  authorize("admin", "staff"),
  async (req, res) => {
    try {
      const resident = await User.findOne({
        email: req.params.email.trim().toLowerCase(),
        role: "student",
      }).select(
        "name email phone emergencyContact roomNumber checkInDate checkOutDate",
      );

      if (!resident)
        return res.status(404).json({ message: "Resident not found" });
      res.json({ resident });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },
);

// UPDATE OCCUPIED COUNT
router.put(
  "/:id/allocate",
  protect,
  authorize("admin", "staff"),
  async (req, res) => {
    try {
      const room = await Room.findById(req.params.id);
      const occupied = Number(req.body.occupied);

      if (!room) return res.status(404).json({ message: "Room not found" });
      if (
        !Number.isInteger(occupied) ||
        occupied < 0 ||
        occupied > room.capacity
      )
        return res
          .status(400)
          .json({
            message: `Occupied beds must be between 0 and ${room.capacity}`,
          });

      room.occupied = occupied;
      room.status = occupied >= room.capacity ? "Full" : "Available";
      await room.save();

      res.json(room);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },
);

// DELETE ROOM
router.delete("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) return res.status(404).json({ message: "Room not found" });
    if (room.occupied > 0)
      return res
        .status(400)
        .json({ message: "Cannot delete an occupied room" });

    await room.deleteOne();
    res.json({ message: "Room deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
