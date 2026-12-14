import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";
import { LogIn, Building2, Eye, EyeOff } from "lucide-react";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Login | Hostel Management";

    return () => {
      document.title = "Hostel Management";
    };
  }, []);

  // =====================================================
  // CREATE ROLE-BASED URL
  // =====================================================

  const createDashboardPath = (user) => {
    const role = user?.role?.toString().trim().toLowerCase() || "";

    const name =
      user?.username?.toString().trim().toLowerCase().replace(/\s+/g, "-") ||
      user?.name?.toString().trim().toLowerCase().replace(/\s+/g, "-") ||
      "";

    // ADMIN
    if (role === "admin") {
      return "/hostel-admin/dashboard";
    }

    // STAFF
    if (role === "staff") {
      return `/hostel-staff-${name}/dashboard`;
    }

    // STUDENT
    if (role === "student") {
      return `/hostel-student-${name}/dashboard`;
    }

    // Fallback
    return "/login";
  };

  // =====================================================
  // LOGIN
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    try {
      setLoading(true);

      const res = await API.post("/auth/login", formData);

      const user = res.data?.user;

      if (!user) {
        setError("Login failed. User information was not returned.");
        return;
      }

      // =================================================
      // STORE AUTHENTICATION DATA
      // =================================================

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(user));

      // =================================================
      // DIRECT ROLE-BASED DASHBOARD URL
      // =================================================

      const dashboardPath = createDashboardPath(user);

      if (dashboardPath === "/login") {
        setError("Unable to determine your account role.");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        return;
      }

      navigate(dashboardPath, { replace: true });
    } catch (err) {
      console.error("Login error:", err);

      setError(
        err.response?.data?.message ||
          "Login failed. Please check your email and password.",
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white p-4">
      <div className="bg-slate-800 p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-700">
        {/* LOGO */}

        <div className="flex items-center justify-center gap-2 mb-6 text-indigo-400">
          <Building2 size={36} />

          <h1 className="text-2xl font-bold text-white">Hostel Hub</h1>
        </div>

        {/* HEADING */}

        <h2 className="text-xl font-semibold mb-6 text-center text-slate-300">
          Welcome Back
        </h2>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="bg-red-500/10 border border-red-500/40 text-red-300 p-3 rounded-lg mb-5 text-sm">
            {error}
          </div>
        )}

        {/* LOGIN FORM */}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* EMAIL */}

          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">
              Email Address
            </label>

            <input
              type="email"
              required
              autoComplete="email"
              className="w-full bg-slate-700 border border-slate-600 rounded-lg p-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              placeholder="Enter your email"
              value={formData.email}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  email: e.target.value,
                })
              }
            />
          </div>

          {/* PASSWORD */}

          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                className="w-full bg-slate-700 border border-slate-600 rounded-lg p-3 pr-12 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    password: e.target.value,
                  })
                }
              />

              {formData.password.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-600/60 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              )}
            </div>
          </div>

          {/* FORGOT PASSWORD */}

          <div className="flex justify-end -mt-2">
            <Link
              to="/forgot-password"
              className="text-sm text-indigo-400 hover:text-indigo-300 hover:underline transition"
            >
              Forgot password?
            </Link>
          </div>

          {/* LOGIN BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition duration-200 flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10"
          >
            <LogIn size={20} />

            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        {/* REGISTER */}

        <p className="mt-6 text-center text-slate-400 text-sm">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="text-indigo-400 hover:text-indigo-300 hover:underline transition"
          >
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
