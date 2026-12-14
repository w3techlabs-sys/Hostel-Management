const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    month: {
      type: String,
      required: true,
      trim: true,
    },
    baseAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    additionalCharges: [
      {
        name: {
          type: String,
          trim: true,
        },
        amount: {
          type: Number,
          default: 0,
          min: 0,
        },
      },
    ],
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lateFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["Unpaid", "Paid", "Partially Paid", "Overdue"],
      default: "Unpaid",
    },
    paymentPlan: {
      type: String,
      enum: ["Full", "Monthly", "Installment"],
      default: "Full",
    },
    totalInstallments: {
      type: Number,
      default: 1,
      min: 1,
    },
    paidInstallments: {
      type: Number,
      default: 0,
      min: 0,
    },
    paidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    paymentDate: {
      type: Date,
    },
    razorpayOrderId: {
      type: String,
    },
    razorpayPaymentId: {
      type: String,
    },
    razorpaySignature: {
      type: String,
    },
    paymentHistory: [
      {
        paymentId: String,
        orderId: String,
        amount: {
          type: Number,
          min: 0,
        },
        paymentMethod: {
          type: String,
          default: "Razorpay",
        },
        paymentDate: {
          type: Date,
          default: Date.now,
        },
        status: {
          type: String,
          enum: ["Success", "Failed", "Refunded"],
          default: "Success",
        },
      },
    ],
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Invoice", invoiceSchema);