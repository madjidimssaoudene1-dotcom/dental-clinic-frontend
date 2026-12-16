import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail, Stethoscope } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import toast from "react-hot-toast";
import { useAuth } from "../../hooks/useAuth";

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login, isAuthenticated, user } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Update the field currently being edited.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    // Clear the field error when the user starts correcting it.
    setErrors((previousErrors) => ({
      ...previousErrors,
      [name]: "",
      general: "",
    }));
  };

  // Perform simple frontend validation.
  const validateForm = () => {
    const validationErrors = {};

    if (!formData.email.trim()) {
      validationErrors.email = "Email is required";
    }

    if (!formData.password) {
      validationErrors.password = "Password is required";
    }

    setErrors(validationErrors);

    return Object.keys(validationErrors).length === 0;
  };

  // Authenticate the user and redirect according to their role.
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);

      const data = await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      toast.success(data.message || "Login successful");

      const destination =
        location.state?.from ||
        (data.user.role === "patient" ? "/patient-portal" : "/dashboard");

      navigate(destination, { replace: true });
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Unable to log in. Please check your credentials.";

      setErrors({
        general: message,
      });

      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  // Logged-in users do not need to see the login page.
  if (isAuthenticated) {
    return (
      <Navigate
        to={user?.role === "patient" ? "/patient-portal" : "/dashboard"}
        replace
      />
    );
  }

  return (
    <main className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
      {/* Left presentation panel */}
      <section className="relative hidden overflow-hidden bg-cyan-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-cyan-500/30" />
        <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-blue-900/30" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
            <Stethoscope size={26} />
          </div>

          <div>
            <p className="text-lg font-bold">DentalCare</p>
            <p className="text-sm text-cyan-100">Clinic Management System</p>
          </div>
        </div>

        <div className="relative max-w-lg">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-cyan-200">
            Professional dental care
          </p>

          <h1 className="text-5xl font-bold leading-tight">
            Manage your clinic from one secure workspace.
          </h1>

          <p className="mt-6 text-lg leading-8 text-cyan-100">
            Organize patients, appointments, treatments, prescriptions and
            medical documents efficiently.
          </p>
        </div>

        <p className="relative text-sm text-cyan-200">
          Secure access for authorized clinic staff
        </p>
      </section>

      {/* Login form */}
      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <div className="mb-4 flex h-13 w-13 items-center justify-center rounded-2xl bg-cyan-600 text-white">
              <Stethoscope size={27} />
            </div>

            <p className="text-lg font-bold text-slate-900">DentalCare</p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-9">
            <div className="mb-8">
              <p className="text-sm font-semibold text-cyan-600">
                Welcome back
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                Sign in to your account
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Enter your clinic account information to continue.
              </p>
            </div>

            {errors.general && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {errors.general}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    placeholder="doctor@clinic.com"
                    className={`w-full rounded-xl border bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:ring-4 ${
                      errors.email
                        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                        : "border-slate-300 focus:border-cyan-500 focus:ring-cyan-100"
                    }`}
                  />
                </div>

                {errors.email && (
                  <p className="mt-2 text-sm text-red-600">{errors.email}</p>
                )}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className={`w-full rounded-xl border bg-white py-3 pl-11 pr-12 text-sm text-slate-900 outline-none transition focus:ring-4 ${
                      errors.password
                        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                        : "border-slate-300 focus:border-cyan-500 focus:ring-cyan-100"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-2 text-sm text-red-600">{errors.password}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-7 flex w-full items-center justify-center rounded-xl bg-cyan-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-cyan-600/20 transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Signing in..." : "Sign in"}
              </button>
            </form>
          </div>

          {/* Patient registration link */}
          <p className="mt-6 text-center text-sm text-slate-500">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-cyan-600 hover:text-cyan-700 hover:underline"
            >
              Register as a patient
            </Link>
          </p>

          <p className="mt-3 text-center text-xs text-slate-400">
            Dental Clinic Management System
          </p>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
