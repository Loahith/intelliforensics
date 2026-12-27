// src/pages/Register.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Fingerprint, AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", department: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    setSubmitting(true);
    try {
      await register(form);
      setSuccess(true);
      setTimeout(() => navigate("/login"), 1400);
    } catch (err) {
      const apiError = err.response?.data;
      setError(apiError?.errors?.map((e) => e.message).join(", ") || apiError?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b1220] p-8 shadow-card">
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-signal text-white shadow-sm">
            <Fingerprint className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-ink-100">Create Account</h1>
          <p className="mt-1 text-sm text-ink-400">Register a new investigator profile</p>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-rose-400/35 bg-rose-500/15 px-3.5 py-2.5 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-danger" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-teal-400/35 bg-teal-500/15 px-3.5 py-2.5 text-sm text-teal-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-signal" />
            <span>Account created. Redirecting to sign in...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-300">Full Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-3.5 py-2.5 text-sm text-ink-100 outline-none placeholder:text-ink-500 focus:border-signal"
              placeholder="Officer Name"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-300">Email address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-3.5 py-2.5 text-sm text-ink-100 outline-none placeholder:text-ink-500 focus:border-signal"
              placeholder="officer@department.gov"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-300">Department</label>
            <input
              value={form.department}
              onChange={(e) => update("department", e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-3.5 py-2.5 text-sm text-ink-100 outline-none placeholder:text-ink-500 focus:border-signal"
              placeholder="Cyber Crime Cell"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-300">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-3.5 py-2.5 pr-10 text-sm text-ink-100 outline-none placeholder:text-ink-500 focus:border-signal"
                placeholder="Min. 8 characters, 1 number"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-100"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-signal py-2.5 text-sm font-semibold text-white transition-colors hover:bg-signal-dim disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-400">
          Already registered?{" "}
          <Link to="/login" className="font-semibold text-signal hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
