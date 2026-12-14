import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";
import { UserPlus, Building2, Eye, EyeOff } from "lucide-react";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^[6-9][0-9]{9}$/;

const validatePassword = (password) => {
  if (!password) return "Password is required.";
  if (password.length < 8)
    return "Password must contain at least 8 characters.";
  if (!/[A-Z]/.test(password))
    return "Password must contain 1 uppercase letter.";
  if (!/[a-z]/.test(password))
    return "Password must contain 1 lowercase letter.";
  if (!/[0-9]/.test(password)) return "Password must contain 1 number.";
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password))
    return "Password must contain 1 special character.";
  return "";
};

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });

  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    phone: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [emailChecking, setEmailChecking] = useState(false);
  const [phoneChecking, setPhoneChecking] = useState(false);
  const [emailExists, setEmailExists] = useState(false);
  const [phoneExists, setPhoneExists] = useState(false);
  const [emailMessage, setEmailMessage] = useState("");
  const [phoneMessage, setPhoneMessage] = useState("");

  const nameValid = formData.name.trim().length >= 2;
  const emailValid = emailRegex.test(formData.email.trim());
  const passwordError = validatePassword(formData.password);
  const passwordValid = !passwordError;
  const phoneValid = phoneRegex.test(formData.phone);

  useEffect(() => {
    document.title = "Register | Hostel Management";
    return () => {
      document.title = "Hostel Management";
    };
  }, []);

  useEffect(() => {
    const email = formData.email.trim().toLowerCase();

    setEmailExists(false);
    setEmailMessage("");

    if (!email || !emailRegex.test(email)) return;

    const timer = setTimeout(async () => {
      try {
        setEmailChecking(true);
        const { data } = await API.get(
          `/auth/check-email?email=${encodeURIComponent(email)}`,
        );

        const exists = Boolean(data?.exists);
        setEmailExists(exists);
        setEmailMessage(
          exists
            ? "This email address is already registered."
            : "Email address is available.",
        );
      } catch (err) {
        console.error("Email check error:", err);
        setEmailMessage("Unable to check email availability.");
      } finally {
        setEmailChecking(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [formData.email]);

  useEffect(() => {
    const phone = formData.phone;

    setPhoneExists(false);
    setPhoneMessage("");

    if (!phone || phone.length !== 10 || !phoneRegex.test(phone)) return;

    const timer = setTimeout(async () => {
      try {
        setPhoneChecking(true);
        const { data } = await API.get(
          `/auth/check-phone?phone=${encodeURIComponent(phone)}`,
        );

        const exists = Boolean(data?.exists);
        setPhoneExists(exists);
        setPhoneMessage(
          exists
            ? "This phone number is already registered."
            : "Phone number is available.",
        );
      } catch (err) {
        console.error("Phone check error:", err);
        setPhoneMessage("Unable to check phone number availability.");
      } finally {
        setPhoneChecking(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [formData.phone]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setTouched({
      name: true,
      email: true,
      password: true,
      phone: true,
    });
    setError("");

    if (!nameValid)
      return setError("Please enter at least 2 characters for the name.");
    if (!emailValid) return setError("Please enter a valid email address.");
    if (emailExists)
      return setError("This email address is already registered.");
    if (!passwordValid) return setError(passwordError);
    if (!phoneValid)
      return setError("Enter a valid 10-digit Indian mobile number.");
    if (phoneExists)
      return setError("This phone number is already registered.");

    if (emailChecking || phoneChecking)
      return setError("Please wait while we check your details.");

    try {
      setLoading(true);

      await API.post("/auth/register", {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        phone: formData.phone,
      });

      alert("✅ Student account created successfully!");
      navigate("/");
    } catch (err) {
      console.error("Registration error:", err);
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const canSubmit =
    nameValid &&
    emailValid &&
    passwordValid &&
    phoneValid &&
    !emailExists &&
    !phoneExists &&
    !emailChecking &&
    !phoneChecking &&
    !loading;

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white p-4">
      <div className="bg-slate-800 p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-700">
        <div className="flex items-center justify-center gap-2 mb-6 text-indigo-400">
          <Building2 size={36} />
          <h1 className="text-2xl font-bold text-white">Hostel Hub</h1>
        </div>

        <h2 className="text-xl font-semibold mb-6 text-center text-slate-300">
          Create Student Account
        </h2>

        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* NAME */}
          <div>
            <label className="block text-sm font-medium mb-1 text-slate-300">
              Full Name
            </label>
            <input
              type="text"
              value={formData.name}
              placeholder="John Doe"
              required
              className={`w-full bg-slate-700 border rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                touched.name && !nameValid
                  ? "border-red-500"
                  : touched.name
                    ? "border-emerald-500"
                    : "border-slate-600"
              }`}
              onChange={(e) => handleChange("name", e.target.value)}
            />
            {touched.name && !nameValid && (
              <p className="text-xs text-red-400 mt-1">
                Name must contain at least 2 characters.
              </p>
            )}
          </div>

          {/* EMAIL */}
          <div>
            <label className="block text-sm font-medium mb-1 text-slate-300">
              Email Address
            </label>
            <input
              type="email"
              value={formData.email}
              placeholder="student@hostel.com"
              required
              className={`w-full bg-slate-700 border rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                touched.email && (!emailValid || emailExists)
                  ? "border-red-500"
                  : touched.email &&
                      emailValid &&
                      !emailExists &&
                      !emailChecking
                    ? "border-emerald-500"
                    : "border-slate-600"
              }`}
              onChange={(e) => handleChange("email", e.target.value)}
            />

            {touched.email && !emailValid && (
              <p className="text-xs text-red-400 mt-1">
                Please enter a valid email address.
              </p>
            )}

            {emailChecking && emailValid && (
              <p className="text-xs text-slate-400 mt-1">
                Checking email availability...
              </p>
            )}

            {!emailChecking && emailValid && emailMessage && (
              <p
                className={`text-xs mt-1 ${
                  emailExists ? "text-red-400" : "text-emerald-400"
                }`}
              >
                {emailExists ? "⚠️ " : "✓ "}
                {emailMessage}
              </p>
            )}
          </div>

          {/* PASSWORD */}
          <div>
            <label className="block text-sm font-medium mb-1 text-slate-300">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={formData.password}
                placeholder="Enter password"
                required
                className={`w-full bg-slate-700 border rounded-lg p-3 pr-12 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  touched.password && !passwordValid
                    ? "border-red-500"
                    : touched.password && passwordValid
                      ? "border-emerald-500"
                      : "border-slate-600"
                }`}
                onChange={(e) => handleChange("password", e.target.value)}
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <p className="text-xs text-slate-400 mt-1">
              Minimum 8 characters with uppercase, lowercase, number and special
              character.
            </p>

            {touched.password && passwordError && (
              <p className="text-xs text-red-400 mt-1">{passwordError}</p>
            )}

            {touched.password && passwordValid && (
              <p className="text-xs text-emerald-400 mt-1">
                ✓ Password is valid.
              </p>
            )}
          </div>

          {/* ACCOUNT TYPE */}
          <div>
            <label className="block text-sm font-medium mb-1 text-slate-300">
              Account Type
            </label>
            <div className="w-full bg-slate-700 border border-slate-600 rounded-lg p-3 text-slate-300">
              Student
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Staff accounts are created by the hostel administrator.
            </p>
          </div>

          {/* PHONE */}
          <div>
            <label className="block text-sm font-medium mb-1 text-slate-300">
              Phone Number
            </label>

            <div
              className={`flex border rounded-lg overflow-hidden ${
                touched.phone && (!phoneValid || phoneExists)
                  ? "border-red-500"
                  : touched.phone &&
                      phoneValid &&
                      !phoneExists &&
                      !phoneChecking
                    ? "border-emerald-500"
                    : "border-slate-600"
              }`}
            >
              <div className="flex items-center px-3 bg-slate-600 border-r border-slate-500 text-slate-200 font-medium">
                +91
              </div>

              <input
                type="tel"
                value={formData.phone}
                placeholder="9876543210"
                inputMode="numeric"
                maxLength={10}
                required
                className="flex-1 bg-slate-700 p-3 text-white outline-none"
                onChange={(e) =>
                  handleChange(
                    "phone",
                    e.target.value.replace(/\D/g, "").slice(0, 10),
                  )
                }
              />
            </div>

            {touched.phone && !formData.phone && (
              <p className="text-xs text-red-400 mt-1">
                Phone number is required.
              </p>
            )}

            {touched.phone && formData.phone && formData.phone.length < 10 && (
              <p className="text-xs text-red-400 mt-1">
                Phone number must contain 10 digits.
              </p>
            )}

            {touched.phone && formData.phone.length === 10 && !phoneValid && (
              <p className="text-xs text-red-400 mt-1">
                Enter a valid Indian mobile number starting with 6, 7, 8 or 9.
              </p>
            )}

            {phoneChecking && phoneValid && (
              <p className="text-xs text-slate-400 mt-1">
                Checking phone number availability...
              </p>
            )}

            {!phoneChecking && phoneValid && phoneMessage && (
              <p
                className={`text-xs mt-1 ${
                  phoneExists ? "text-red-400" : "text-emerald-400"
                }`}
              >
                {phoneExists ? "⚠️ " : "✓ "}
                {phoneMessage}
              </p>
            )}
          </div>

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition flex items-center justify-center gap-2"
          >
            <UserPlus size={20} />
            {loading
              ? "Creating Account..."
              : emailChecking || phoneChecking
                ? "Checking Details..."
                : "Sign Up"}
          </button>
        </form>

        <p className="mt-6 text-center text-slate-400 text-sm">
          Already have an account?{" "}
          <Link to="/" className="text-indigo-400 hover:underline">
            Log in here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
