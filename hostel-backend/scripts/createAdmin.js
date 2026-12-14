// Creates (or promotes) an admin account.
//
// Usage:
//   npm run create-admin -- "Admin Name" admin@example.com "Password@123"
//
// If the email already exists, that user is promoted to admin and
// their password is set to the one given.

const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dns = require("dns");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const User = require("../models/User");

const validatePassword = (password) =>
  password &&
  password.length >= 8 &&
  /[A-Z]/.test(password) &&
  /[a-z]/.test(password) &&
  /[0-9]/.test(password) &&
  /[!@#$%^&*(),.?":{}|<>]/.test(password);

const main = async () => {
  const [name, rawEmail, password] = process.argv.slice(2);

  if (!name || !rawEmail || !password) {
    console.error(
      'Usage: npm run create-admin -- "Admin Name" admin@example.com "Password@123"',
    );
    process.exit(1);
  }

  if (!validatePassword(password)) {
    console.error(
      "Password must be at least 8 characters with 1 uppercase, 1 lowercase, 1 number and 1 special character.",
    );
    process.exit(1);
  }

  const email = rawEmail.trim().toLowerCase();

  await mongoose.connect(process.env.MONGO_URI);

  const hashed = await bcrypt.hash(password, 10);
  const existing = await User.findOne({ email });

  if (existing) {
    existing.role = "admin";
    existing.password = hashed;
    await existing.save();
    console.log(`Existing user ${email} is now an admin (password updated).`);
  } else {
    await User.create({ name: name.trim(), email, password: hashed, role: "admin" });
    console.log(`Admin account created: ${email}`);
  }

  await mongoose.disconnect();
};

main().catch(async (err) => {
  console.error("Failed to create admin:", err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
