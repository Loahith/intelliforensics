// src/pages/Login.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Fingerprint, AlertCircle, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check your credentials.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b1220] p-8 shadow-card">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-signal text-white shadow-sm">
            <Fingerprint className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-ink-100">IntelliForensics AI</h1>
          <p className="mt-1 text-sm text-ink-400">Sign in to your investigator workspace</p>
        </div>

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-rose-400/35 bg-rose-500/15 px-3.5 py-2.5 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-danger" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-300">Email address</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-3.5 py-2.5 text-sm text-ink-100 outline-none transition-colors placeholder:text-ink-500 focus:border-signal"
              placeholder="officer@department.gov"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-300">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-3.5 py-2.5 pr-10 text-sm text-ink-100 outline-none transition-colors placeholder:text-ink-500 focus:border-signal"
                placeholder="Enter your password"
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
            className="mt-1 w-full rounded-lg bg-signal py-2.5 text-sm font-semibold text-white transition-colors hover:bg-signal-dim disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-400">
          Need an account?{" "}
          <Link to="/register" className="font-semibold text-signal hover:underline">
            Register as investigator
          </Link>
        </p>
      </div>
    </div>
  );
}
