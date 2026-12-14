const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dns = require("dns");

require("dotenv").config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const authRoutes = require("./routes/authRoutes");
const roomRoutes = require("./routes/roomRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const invoiceRoutes = require("./routes/invoiceRoutes");
const discountRoutes = require("./routes/discountRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const messageRoutes = require("./routes/messageRoutes");
const userRoutes = require("./routes/userRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const financialRoutes = require("./routes/financialRoutes");
const backupRoutes = require("./routes/backupRoutes");
const contactAdminRoutes = require("./routes/contactAdminRoutes");
const reportRoutes = require("./routes/reportRoutes");
const residentRoutes = require("./routes/residentRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =====================================================
// API ROUTES
// =====================================================

app.use("/api/auth", authRoutes);

app.use("/api/users", userRoutes);

app.use("/api/rooms", roomRoutes);

app.use("/api/complaints", complaintRoutes);

app.use("/api/invoices", invoiceRoutes);

app.use("/api/discounts", discountRoutes);

app.use("/api/expenses", expenseRoutes);

app.use("/api/financial", financialRoutes);

app.use("/api/notifications", notificationRoutes);

app.use("/api/messages", messageRoutes);

app.use("/api/backups", backupRoutes);

app.use("/api/contact-admin", contactAdminRoutes);

app.use("/api/reports", reportRoutes);

app.use("/api/residents", residentRoutes);

// =====================================================
// HOME
// =====================================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Hostel Management API is Running...",
  });
});

// =====================================================
// HEALTH CHECK
// =====================================================

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Hostel Management API is healthy",

    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

// =====================================================
// 404 HANDLER
// =====================================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// =====================================================
// ERROR HANDLER
// =====================================================

app.use((err, req, res, next) => {
  console.error("Server error:", err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

// =====================================================
// DATABASE CONNECTION
// =====================================================

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("DB Connection Error:", err);
  });
