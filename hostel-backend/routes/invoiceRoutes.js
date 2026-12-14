const express = require("express");
const crypto = require("crypto");
const Razorpay = require("razorpay");

const Invoice = require("../models/Invoice");
const User = require("../models/User");
const { protect, authorize } = require("../middleware/authMiddleware");
const { sendEmail } = require("../utils/email");

const router = express.Router();

// =====================================================
// HELPERS
// =====================================================

const calculateInvoiceAmount = (invoice) => {
  const base = Number(invoice.baseAmount || 0);

  const additional = (invoice.additionalCharges || []).reduce(
    (sum, charge) => sum + Number(charge.amount || 0),
    0,
  );

  return Math.max(
    1,
    base +
      additional -
      Number(invoice.discount || 0) +
      Number(invoice.lateFee || 0),
  );
};

const updateInvoiceStatus = async (invoice) => {
  if (!invoice) return invoice;

  const amount = calculateInvoiceAmount(invoice);
  let changed = Number(invoice.amount) !== amount;

  invoice.amount = amount;

  if (invoice.status === "Paid" || !invoice.dueDate) {
    if (changed) await invoice.save();
    return invoice;
  }

  const dueDate = new Date(invoice.dueDate);
  dueDate.setHours(23, 59, 59, 999);

  const paid = Number(invoice.paidAmount || 0);
  let status = "Unpaid";

  if (paid >= amount) {
    status = "Paid";
  } else if (paid > 0) {
    status = "Partially Paid";
  } else if (new Date() > dueDate) {
    status = "Overdue";
  }

  if (invoice.status !== status) {
    invoice.status = status;
    changed = true;
  }

  if (changed) await invoice.save();

  return invoice;
};

const errorResponse = (res, error, message) => {
  console.error(message, error);
  return res.status(500).json({
    message,
    error: error.message,
  });
};

// =====================================================
// CREATE INVOICE
// =====================================================

router.post("/", protect, authorize("admin"), async (req, res) => {
  try {
    const {
      studentId,
      month,
      amount,
      baseAmount,
      additionalCharges,
      discount,
      lateFee,
      dueDate,
      paymentPlan,
      totalInstallments,
      notes,
    } = req.body;

    if (!studentId || !month || amount === undefined || !dueDate) {
      return res.status(400).json({
        message: "Student, month, amount and due date are required",
      });
    }

    const student = await User.findById(studentId).select(
      "name email role roomNumber",
    );

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (student.role?.toString().trim().toLowerCase() !== "student") {
      return res.status(400).json({
        message: "Invoice can only be created for a student",
      });
    }

    if (!student.roomNumber?.toString().trim()) {
      return res.status(400).json({
        message:
          "Cannot create invoice. The student has not been allocated a room yet.",
      });
    }

    const requestedAmount = Number(amount);

    if (!Number.isFinite(requestedAmount) || requestedAmount <= 0) {
      return res.status(400).json({
        message: "Invoice amount must be greater than 0",
      });
    }

    const invoiceBaseAmount = Number(baseAmount ?? amount);

    if (!Number.isFinite(invoiceBaseAmount) || invoiceBaseAmount < 0) {
      return res.status(400).json({
        message: "Base amount must be 0 or greater",
      });
    }

    const charges = Array.isArray(additionalCharges) ? additionalCharges : [];

    const additionalTotal = charges.reduce(
      (sum, charge) => sum + Number(charge.amount || 0),
      0,
    );

    const finalAmount = Math.max(
      1,
      invoiceBaseAmount +
        additionalTotal -
        Math.max(0, Number(discount || 0)) +
        Math.max(0, Number(lateFee || 0)),
    );

    if (!Number.isFinite(finalAmount) || finalAmount <= 0) {
      return res.status(400).json({
        message: "Invoice amount must be greater than 0",
      });
    }

    const invoice = await Invoice.create({
      student: studentId,
      month: month.trim(),
      amount: finalAmount,
      baseAmount: invoiceBaseAmount,
      additionalCharges: charges,
      discount: Math.max(0, Number(discount || 0)),
      lateFee: Math.max(0, Number(lateFee || 0)),
      dueDate,
      paymentPlan: paymentPlan || "Full",
      totalInstallments: Math.max(1, Number(totalInstallments || 1)),
      paidInstallments: 0,
      paidAmount: 0,
      status: "Unpaid",
      notes: notes || "",
    });

    const result = await Invoice.findById(invoice._id).populate(
      "student",
      "name email roomNumber",
    );

    res.status(201).json(result);
  } catch (error) {
    return errorResponse(res, error, "Create invoice error");
  }
});

// =====================================================
// GET ALL INVOICES
// =====================================================

router.get("/", protect, authorize("admin", "staff"), async (req, res) => {
  try {
    const invoices = await Invoice.find()
      .populate("student", "name email roomNumber")
      .sort({ createdAt: -1 });

    for (const invoice of invoices) {
      await updateInvoiceStatus(invoice);
    }

    res.json(invoices);
  } catch (error) {
    return errorResponse(res, error, "Invoice fetch error");
  }
});

// =====================================================
// GET MY INVOICES
// =====================================================

router.get("/my", protect, authorize("student"), async (req, res) => {
  try {
    const invoices = await Invoice.find({ student: req.user._id })
      .populate("student", "name email roomNumber")
      .sort({ createdAt: -1 });

    for (const invoice of invoices) {
      await updateInvoiceStatus(invoice);
    }

    res.json(invoices);
  } catch (error) {
    return errorResponse(res, error, "My invoices error");
  }
});

// =====================================================
// PAYMENT HISTORY
// =====================================================

router.get("/:id/payment-history", protect, async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    const isOwner = invoice.student.toString() === req.user._id.toString();

    const isManager = ["admin", "staff"].includes(req.user.role);

    if (!isOwner && !isManager) {
      return res.status(403).json({
        message: "You do not have permission to view this payment history",
      });
    }

    res.json(invoice.paymentHistory || []);
  } catch (error) {
    return errorResponse(res, error, "Payment history error");
  }
});

// =====================================================
// UPDATE LATE FEE
// =====================================================

router.put("/:id/late-fee", protect, authorize("admin"), async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    if (invoice.status === "Paid") {
      return res.status(400).json({
        message: "Cannot change late fee on a paid invoice",
      });
    }

    const lateFee = Number(req.body.lateFee || 0);

    if (!Number.isFinite(lateFee) || lateFee < 0) {
      return res.status(400).json({
        message: "Late fee must be 0 or greater",
      });
    }

    invoice.lateFee = lateFee;
    invoice.amount = calculateInvoiceAmount(invoice);

    await updateInvoiceStatus(invoice);
    await invoice.save();

    res.json({
      message: "Late fee updated successfully",
      invoice,
    });
  } catch (error) {
    return errorResponse(res, error, "Late fee update error");
  }
});

// =====================================================
// CREATE RAZORPAY ORDER
// =====================================================

router.post(
  "/:id/create-order",
  protect,
  authorize("student"),
  async (req, res) => {
    try {
      const keyId = process.env.RAZORPAY_KEY_ID;
      const keySecret = process.env.RAZORPAY_KEY_SECRET;

      if (!keyId || !keySecret) {
        return res.status(500).json({
          message: "Razorpay keys are missing in server environment variables",
        });
      }

      const invoice = await Invoice.findById(req.params.id).populate(
        "student",
        "name email roomNumber",
      );

      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }

      await updateInvoiceStatus(invoice);

      if (!invoice.student) {
        return res.status(400).json({
          message: "Invoice student information is missing",
        });
      }

      if (invoice.student._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          message: "You do not have permission to pay this invoice",
        });
      }

      if (invoice.status === "Paid") {
        return res.status(400).json({
          message: "Invoice is already paid",
        });
      }

      if (!invoice.student.roomNumber?.toString().trim()) {
        return res.status(400).json({
          message:
            "Cannot make payment. Student has not been allocated a room.",
        });
      }

      const paymentAmount = Number(invoice.amount);

      if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
        return res.status(400).json({
          message: "Invalid invoice amount",
        });
      }

      const razorpay = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });

      const order = await razorpay.orders.create({
        amount: Math.round(paymentAmount * 100),
        currency: "INR",
        receipt: `inv_${invoice._id}_${Date.now()}`,
      });

      invoice.razorpayOrderId = order.id;
      await invoice.save();

      res.json({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId,
        invoice: {
          id: invoice._id,
          month: invoice.month,
          amount: invoice.amount,
          studentName: invoice.student?.name || "",
          studentEmail: invoice.student?.email || "",
        },
      });
    } catch (error) {
      return errorResponse(res, error, "Failed to create Razorpay order");
    }
  },
);

// =====================================================
// VERIFY PAYMENT
// =====================================================

router.post(
  "/:id/verify-payment",
  protect,
  authorize("student"),
  async (req, res) => {
    try {
      const { razorpay_payment_id, razorpay_order_id, razorpay_signature } =
        req.body;

      if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
        return res.status(400).json({
          message: "Incomplete Razorpay payment details",
        });
      }

      const invoice = await Invoice.findById(req.params.id).populate(
        "student",
        "name email roomNumber",
      );

      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }

      if (invoice.student._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          message: "You do not have permission to verify this invoice",
        });
      }

      if (invoice.razorpayOrderId !== razorpay_order_id) {
        return res.status(400).json({
          message: "Razorpay order ID does not match",
        });
      }

      const secret = process.env.RAZORPAY_KEY_SECRET;

      if (!secret) {
        return res.status(500).json({
          message:
            "Razorpay secret key is missing in server environment variables",
        });
      }

      const generatedSignature = crypto
        .createHmac("sha256", secret)
        .update(`${invoice.razorpayOrderId}|${razorpay_payment_id}`)
        .digest("hex");

      if (generatedSignature !== razorpay_signature) {
        return res.status(400).json({
          message: "Payment signature verification failed",
        });
      }

      const paymentDate = new Date();
      const amountPaid = Number(invoice.amount || 0);

      invoice.status = "Paid";
      invoice.paymentDate = paymentDate;
      invoice.razorpayPaymentId = razorpay_payment_id;
      invoice.razorpaySignature = razorpay_signature;
      invoice.paidInstallments = invoice.totalInstallments;
      invoice.paidAmount = amountPaid;

      if (!Array.isArray(invoice.paymentHistory)) {
        invoice.paymentHistory = [];
      }

      invoice.paymentHistory.push({
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        amount: amountPaid,
        paymentMethod: "Razorpay",
        paymentDate,
        status: "Success",
      });

      await invoice.save();

      let emailSent = false;

      if (invoice.student?.email) {
        const emailResult = await sendEmail({
          to: invoice.student.email,
          subject: "Hostel Payment Successful",

          text: `
Hello ${invoice.student.name || "Student"},

Your hostel invoice payment has been successfully completed.

Invoice Month: ${invoice.month}
Amount Paid: ₹${amountPaid}
Payment Method: Razorpay
Payment ID: ${razorpay_payment_id}
Payment Date: ${paymentDate.toLocaleString("en-IN")}

Thank you,
Hostel Management
          `.trim(),

          html: `
<div style="font-family:Arial,sans-serif;line-height:1.6;">
  <h2>Hostel Payment Successful</h2>
  <p>Hello <strong>${invoice.student.name || "Student"}</strong>,</p>
  <p>Your hostel invoice payment has been successfully completed.</p>

  <table style="border-collapse:collapse;width:100%;max-width:600px;">
    <tr>
      <td style="border:1px solid #ddd;padding:8px;">Invoice Month</td>
      <td style="border:1px solid #ddd;padding:8px;">${invoice.month}</td>
    </tr>
    <tr>
      <td style="border:1px solid #ddd;padding:8px;">Amount Paid</td>
      <td style="border:1px solid #ddd;padding:8px;">₹${amountPaid}</td>
    </tr>
    <tr>
      <td style="border:1px solid #ddd;padding:8px;">Payment Method</td>
      <td style="border:1px solid #ddd;padding:8px;">Razorpay</td>
    </tr>
    <tr>
      <td style="border:1px solid #ddd;padding:8px;">Payment ID</td>
      <td style="border:1px solid #ddd;padding:8px;">${razorpay_payment_id}</td>
    </tr>
    <tr>
      <td style="border:1px solid #ddd;padding:8px;">Payment Date</td>
      <td style="border:1px solid #ddd;padding:8px;">
        ${paymentDate.toLocaleString("en-IN")}
      </td>
    </tr>
  </table>

  <p>
    Thank you,<br />
    <strong>Hostel Management</strong>
  </p>
</div>
          `.trim(),
        });

        emailSent = Boolean(emailResult.success);

        if (!emailSent) {
          console.error("Payment email could not be sent:", emailResult.error);
        }
      }

      res.json({
        message: "Payment verified successfully",
        emailSent,
        invoice,
      });
    } catch (error) {
      return errorResponse(res, error, "Failed to verify payment");
    }
  },
);

module.exports = router;
