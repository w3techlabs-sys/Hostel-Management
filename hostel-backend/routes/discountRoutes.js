const express = require("express");
const Invoice = require("../models/Invoice");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// APPLY / UPDATE / REMOVE DISCOUNT
router.put("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        message: "Invoice not found",
      });
    }

    if (invoice.status === "Paid") {
      return res.status(400).json({
        message: "Cannot change discount on a paid invoice",
      });
    }

    const discount = Number(req.body.discount || 0);

    if (!Number.isFinite(discount) || discount < 0) {
      return res.status(400).json({
        message: "Discount must be a valid non-negative number",
      });
    }

    const charges = Array.isArray(invoice.additionalCharges)
      ? invoice.additionalCharges.reduce(
          (sum, charge) => sum + Number(charge.amount || 0),
          0
        )
      : 0;

    const newAmount =
      Number(invoice.baseAmount || 0) +
      charges +
      Number(invoice.lateFee || 0) -
      discount;

    if (newAmount < 1) {
      return res.status(400).json({
        message: "Discount cannot reduce the invoice below ₹1",
      });
    }

    invoice.discount = discount;
    invoice.amount = Math.round(newAmount * 100) / 100;

    await invoice.save();

    const updated = await Invoice.findById(invoice._id).populate(
      "student",
      "name email roomNumber"
    );

    res.json({
      message: "Discount updated successfully",
      invoice: updated,
    });
  } catch (error) {
    console.error("Discount update error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;