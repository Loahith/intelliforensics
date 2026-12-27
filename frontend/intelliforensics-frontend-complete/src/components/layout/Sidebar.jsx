// src/components/layout/Sidebar.jsx
import { NavLink } from "react-router-dom";
import {
  LayoutGrid,
  UploadCloud,
  FolderSearch,
  Network,
  Sparkles,
  BarChart3,
  ShieldCheck,
  Fingerprint,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { to: "/cases", label: "Cases", icon: FolderSearch },
  { to: "/upload", label: "Upload Center", icon: UploadCloud },
  { to: "/graph", label: "Relationship Map", icon: Network },
  { to: "/assistant", label: "AI Assistant", icon: Sparkles },
  { to: "/reports", label: "Reports", icon: BarChart3 },
];

function getInitials(name) {
  if (!name) return "LV";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export default function Sidebar({ open = false, onClose }) {
  const { isAdmin, user } = useAuth();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/[0.07] bg-[#070d19]/95 backdrop-blur-xl transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          open ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* Subtle bottom-left teal glow accent */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-[radial-gradient(ellipse_at_bottom_left,rgba(20,184,166,0.18),transparent_70%)]" />

        {/* Brand header */}
        <div className="relative flex items-center justify-between px-5 py-6">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-teal-400/50 bg-gradient-to-br from-teal-500/25 to-cyan-500/10 text-teal-300 shadow-[0_0_20px_rgba(20,184,166,0.3)]">
              <Fingerprint className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-[15px] font-bold leading-tight text-white">IntelliForensics</p>
              <p className="mono-tag mt-0.5 text-[10px] text-teal-400">AI Platform</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-400 hover:bg-white/5 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="relative flex-1 space-y-1.5 overflow-y-auto px-3 py-2">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                  isActive
                    ? "nav-active-pill text-white"
                    : "border border-transparent text-ink-300 hover:bg-white/[0.04] hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`h-[18px] w-[18px] ${isActive ? "text-teal-200" : "text-ink-400"}`} />
                  {label}
                </>
              )}
            </NavLink>
          ))}

          {isAdmin && (
            <div className="pt-4">
              <p className="mono-tag mb-2 px-4 text-ink-500">Administration</p>
              <NavLink
                to="/admin"
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                    isActive
                      ? "nav-active-pill text-white"
                      : "border border-transparent text-ink-300 hover:bg-white/[0.04] hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <ShieldCheck className={`h-[18px] w-[18px] ${isActive ? "text-teal-200" : "text-ink-400"}`} />
                    Admin Panel
                  </>
                )}
              </NavLink>
            </div>
          )}
        </nav>

        {/* User profile footer */}
        <div className="relative p-4">
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-teal-400/60 bg-teal-500/15 text-xs font-bold text-teal-200">
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{user?.name || "Investigator"}</p>
                <p className="truncate text-[11px] text-ink-400">{user?.department || "Digital Forensics Unit"}</p>
              </div>
            </div>
            <p className="mono-tag mt-3 border-t border-white/[0.06] pt-2.5 text-[10px] text-ink-400">
              IntelliForensics v2.0
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
