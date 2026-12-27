// src/pages/Cases.jsx
import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, X, ChevronRight, Search, ArrowUpDown } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import Panel from "../components/ui/Panel";
import StatusBadge from "../components/ui/StatusBadge";
import RiskBadge from "../components/ui/RiskBadge";
import { Loading, Empty, ErrorBanner } from "../components/ui/States";
import { CasesApi } from "../api/cases";
import { useToast } from "../context/ToastContext";

const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "open", label: "Open" },
  { key: "in_progress", label: "In Progress" },
  { key: "closed", label: "Closed" },
  { key: "archived", label: "Archived" },
];

const PRIORITY_BADGE = {
  low: "bg-white/[0.06] text-ink-300 border-white/10",
  medium: "bg-sky-500/15 text-sky-200 border-sky-400/35",
  high: "bg-amber-500/15 text-amber-200 border-amber-400/35",
  critical: "bg-rose-500/15 text-rose-200 border-rose-400/35",
};

function CreateCaseModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ title: "", description: "", priority: "medium", deviceInfo: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const newCase = await CasesApi.create(form);
      toast(`Case ${newCase.case_number} created`, "success");
      onCreated(newCase);
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create case";
      setError(msg);
      toast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b1220] p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink-100">New Investigation Case</h2>
            <p className="text-xs text-ink-400">Create a case container before uploading UFDR evidence.</p>
          </div>
          <button onClick={onClose} className="rounded-md p-1 text-ink-400 hover:bg-ink-800 hover:text-ink-100">
            <X className="h-5 w-5" />
          </button>
        </div>
        <ErrorBanner message={error} onDismiss={() => setError("")} />
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-300">Case Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-3 py-2 text-sm text-ink-100 outline-none focus:border-signal"
              placeholder="Suspicious WhatsApp Activity - Sector 18"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-300">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-3 py-2 text-sm text-ink-100 outline-none focus:border-signal"
              placeholder="Device seized during raid..."
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-300">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-3 py-2 text-sm text-ink-100 outline-none focus:border-signal"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-300">Device Info</label>
              <input
                value={form.deviceInfo}
                onChange={(e) => setForm({ ...form, deviceInfo: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-3 py-2 text-sm text-ink-100 outline-none focus:border-signal"
                placeholder="Samsung S21"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-ink-700 px-4 py-2 text-xs font-semibold text-ink-300 hover:bg-ink-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-signal px-4 py-2 text-xs font-semibold text-white hover:bg-signal-dim disabled:opacity-50"
            >
              {submitting ? "Creating..." : "Create Case"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Cases() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    CasesApi.list()
      .then(setCases)
      .catch((err) => setError(err.response?.data?.message || "Failed to load cases"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cases
      .filter((c) => statusFilter === "all" || c.status === statusFilter)
      .filter((c) => {
        if (!q) return true;
        return (
          (c.case_number || "").toLowerCase().includes(q) ||
          (c.title || "").toLowerCase().includes(q) ||
          (c.device_info || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === "risk") return (Number(b.risk_score) || 0) - (Number(a.risk_score) || 0);
        return new Date(b.created_at) - new Date(a.created_at);
      });
  }, [cases, query, statusFilter, sortBy]);

  function handleCreated(newCase) {
    setShowModal(false);
    navigate(`/cases/${newCase._id || newCase.id}`);
  }

  return (
    <AppShell
      title="Cases"
      subtitle="Search, filter, and manage digital forensic investigations"
      actions={
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 rounded-lg bg-signal px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-signal-dim"
        >
          <Plus className="h-3.5 w-3.5" />
          New Case
        </button>
      }
    >
      <ErrorBanner message={error} onDismiss={() => setError("")} />

      <Panel bodyClassName="p-0">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-700 px-5 py-4">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search case #, title, or device..."
              className="w-full rounded-lg border border-white/10 bg-[#0b1220] py-2 pl-9 pr-3 text-sm text-ink-100 outline-none placeholder:text-ink-500 focus:border-signal"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1 rounded-lg bg-ink-800 p-1">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setStatusFilter(f.key)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    statusFilter === f.key
                      ? "bg-ink-900 text-white shadow-sm"
                      : "text-ink-400 hover:text-ink-100"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => setSortBy((s) => (s === "newest" ? "risk" : "newest"))}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0b1220] px-3 py-1.5 text-xs font-medium text-ink-300 hover:border-ink-600 hover:text-ink-100"
              title="Toggle sort order"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              {sortBy === "newest" ? "Newest" : "Highest Risk"}
            </button>
          </div>
        </div>

        {loading ? (
          <Loading label="Loading cases..." />
        ) : filtered.length === 0 ? (
          <Empty
            label={cases.length === 0 ? "No cases yet." : "No cases match your filters."}
            action={
              cases.length === 0 && (
                <button
                  onClick={() => setShowModal(true)}
                  className="rounded-lg bg-signal px-3.5 py-2 text-xs font-semibold text-white hover:bg-signal-dim"
                >
                  Create your first case
                </button>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-ink-700 bg-ink-800/60 text-left text-xs font-semibold text-ink-400">
                <tr>
                  <th className="px-5 py-3">Case Number</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Risk</th>
                  <th className="px-5 py-3">Created</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-700">
                {filtered.map((c) => (
                  <tr
                    key={c._id || c.id}
                    onClick={() => navigate(`/cases/${c._id || c.id}`)}
                    className="cursor-pointer transition-colors hover:bg-ink-800/60"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs text-ink-300">{c.case_number}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink-100">{c.title}</p>
                      {c.device_info && <p className="text-xs text-ink-400">{c.device_info}</p>}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${
                          PRIORITY_BADGE[c.priority] || PRIORITY_BADGE.medium
                        }`}
                      >
                        {c.priority || "medium"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge status={c.status} /></td>
                    <td className="px-5 py-3.5"><RiskBadge score={c.risk_score} /></td>
                    <td className="px-5 py-3.5 text-xs text-ink-400">{new Date(c.created_at).toLocaleDateString()}</td>
                    <td className="px-5 py-3.5 text-right"><ChevronRight className="inline h-4 w-4 text-ink-400" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {showModal && <CreateCaseModal onClose={() => setShowModal(false)} onCreated={handleCreated} />}
    </AppShell>
  );
}
