import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import {
  Building2,
  LockKeyhole,
  Eye,
  EyeOff,
  Check,
  ArrowLeft,
} from "lucide-react";

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState("email"); // "email" -> "reset"
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [info, setInfo] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // =====================================================
  // PAGE TITLE
  // =====================================================

  useEffect(() => {
    document.title = "Forgot Password | Hostel Management";

    return () => {
      document.title = "Hostel Management";
    };
  }, []);

  // =====================================================
  // PASSWORD RULES
  // =====================================================

  const passwordRules = {
    length: newPassword.length >= 8,
    uppercase: /[A-Z]/.test(newPassword),
    lowercase: /[a-z]/.test(newPassword),
    number: /[0-9]/.test(newPassword),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(newPassword),
  };

  const passwordIsValid =
    passwordRules.length &&
    passwordRules.uppercase &&
    passwordRules.lowercase &&
    passwordRules.number &&
    passwordRules.special;

  // =====================================================
  // STEP 1: REQUEST RESET CODE
  // =====================================================

  const handleSendCode = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    try {
      setLoading(true);

      const res = await API.post("/auth/forgot-password", {
        email: email.trim(),
      });

      setInfo(
        res.data.message ||
          "If an account exists for this email, a reset code has been sent.",
      );
      setStep("reset");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to send reset code. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // STEP 2: RESET PASSWORD WITH CODE
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^\d{6}$/.test(code.trim())) {
      setError("Enter the 6-digit code from your email.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!passwordIsValid) {
      setError("Please meet all password requirements before continuing.");
      return;
    }

    try {
      setLoading(true);

      const res = await API.post("/auth/reset-password", {
        email: email.trim(),
        code: code.trim(),
        newPassword,
      });

      alert(
        res.data.message ||
          "Password changed successfully. Please log in with your new password.",
      );

      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to reset password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white p-4">
      <div className="bg-slate-800 p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-700">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <Building2 size={36} className="text-indigo-400" />

          <h1 className="text-2xl font-bold text-white">Hostel Hub</h1>
        </div>

        {/* Heading */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <div className="bg-indigo-500/10 p-3 rounded-full">
              <LockKeyhole size={28} className="text-indigo-400" />
            </div>
          </div>

          <h2 className="text-xl font-semibold text-white">
            Reset your password
          </h2>

          <p className="text-sm text-slate-400 mt-2">
            {step === "email"
              ? "Enter your email and we'll send you a 6-digit reset code."
              : "Enter the code from your email and create a new password."}
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/40 text-red-300 p-3 rounded-lg mb-5 text-sm">
            {error}
          </div>
        )}

        {/* Info */}
        {info && !error && (
          <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 p-3 rounded-lg mb-5 text-sm">
            {info}
          </div>
        )}

        {step === "email" ? (
          <form onSubmit={handleSendCode} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2 text-slate-300">
                Email Address
              </label>

              <input
                type="email"
                required
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition duration-200 shadow-lg shadow-indigo-600/10 flex items-center justify-center"
            >
              {loading ? "Sending Code..." : "Send Reset Code"}
            </button>
          </form>
        ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email (locked) */}
          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">
              Email Address
            </label>

            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                disabled
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-3 text-slate-400"
              />

              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setCode("");
                  setInfo("");
                  setError("");
                }}
                className="text-sm text-indigo-400 hover:text-indigo-300 px-2 whitespace-nowrap"
              >
                Change
              </button>
            </div>
          </div>

          {/* Reset Code */}
          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">
              Reset Code
            </label>

            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              placeholder="6-digit code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-3 text-white tracking-[0.4em] placeholder:tracking-normal placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
          </div>

          {/* New Password */}
          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">
              New Password
            </label>

            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                required
                placeholder="Enter your new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-3 pr-12 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />

              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition p-1"
                aria-label={showNewPassword ? "Hide password" : "Show password"}
              >
                {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Password Requirements */}
          <div className="bg-slate-700/50 border border-slate-600 rounded-lg p-4">
            <p className="text-sm font-medium text-slate-300 mb-3">
              Password must contain:
            </p>

            <div className="grid grid-cols-1 gap-2">
              <PasswordRule
                valid={passwordRules.length}
                text="At least 8 characters"
              />

              <PasswordRule
                valid={passwordRules.uppercase}
                text="One uppercase letter"
              />

              <PasswordRule
                valid={passwordRules.lowercase}
                text="One lowercase letter"
              />

              <PasswordRule valid={passwordRules.number} text="One number" />

              <PasswordRule
                valid={passwordRules.special}
                text="One special character"
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">
              Confirm New Password
            </label>

            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`w-full bg-slate-700 border rounded-lg px-3 py-3 pr-12 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
                  confirmPassword && newPassword !== confirmPassword
                    ? "border-red-500"
                    : confirmPassword && newPassword === confirmPassword
                      ? "border-emerald-500"
                      : "border-slate-600"
                }`}
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition p-1"
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {/* Password Match */}
            {confirmPassword && (
              <p
                className={`text-xs mt-2 ${
                  newPassword === confirmPassword
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {newPassword === confirmPassword
                  ? "✓ Passwords match"
                  : "✕ Passwords do not match"}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition duration-200 shadow-lg shadow-indigo-600/10 flex items-center justify-center"
          >
            {loading ? "Changing Password..." : "Change Password"}
          </button>
        </form>
        )}

        {/* Back to Login */}
        <Link
          to="/"
          className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-400 hover:text-indigo-400 transition"
        >
          <ArrowLeft size={16} />
          Back to Login
        </Link>
      </div>
    </div>
  );
};

// =====================================================
// PASSWORD RULE COMPONENT
// =====================================================

const PasswordRule = ({ valid, text }) => {
  return (
    <div className="flex items-center gap-2 text-xs">
      <div
        className={`w-4 h-4 rounded-full flex items-center justify-center ${
          valid
            ? "bg-emerald-500/20 text-emerald-400"
            : "bg-slate-600 text-slate-500"
        }`}
      >
        {valid && <Check size={11} />}
      </div>

      <span className={valid ? "text-emerald-400" : "text-slate-400"}>
        {text}
      </span>
    </div>
  );
};

export default ForgotPassword;
