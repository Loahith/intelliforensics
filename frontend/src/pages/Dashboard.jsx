// src/pages/Dashboard.jsx
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  FileText, Users, Phone, MessageSquare, MapPin, ShieldCheck,
  UploadCloud, MessageSquareText, Plus, ChevronRight, FolderOpen, History, CheckCircle2,
} from "lucide-react";
import AppShell from "../components/layout/AppShell";
import StatCard from "../components/ui/StatCard";
import Panel from "../components/ui/Panel";
import StatusBadge from "../components/ui/StatusBadge";
import RiskBadge from "../components/ui/RiskBadge";
import { Loading, ErrorBanner, Empty } from "../components/ui/States";
import { DashboardApi, CasesApi } from "../api/cases";

const PIE_COLORS = ["#2dd4bf", "#38bdf8", "#a78bfa", "#fb7185", "#fbbf24"];
const TT_STYLE = {
  background: "#0b1220",
  border: "1px solid rgba(45, 212, 191, 0.25)",
  borderRadius: "10px",
  fontSize: 12,
  color: "#f1f5f9",
  boxShadow: "0 10px 24px rgba(0, 0, 0, 0.5)",
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [recentCases, setRecentCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([DashboardApi.stats(), CasesApi.list().catch(() => [])])
      .then(([stats, cases]) => {
        setData(stats);
        setRecentCases(cases.slice(0, 5));
      })
      .catch((err) => setError(err.response?.data?.message || "Failed to load statistics"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AppShell title="Dashboard" subtitle="Overview of active investigations and extracted evidence">
        <Loading label="Loading platform statistics..." />
      </AppShell>
    );
  }
  if (error) {
    return (
      <AppShell title="Dashboard">
        <ErrorBanner message={error} />
      </AppShell>
    );
  }

  const { case_summary, evidence_summary, charts } = data;

  return (
    <AppShell
      title="Dashboard"
      subtitle="Overview of active investigations and extracted evidence"
      actions={
        <Link
          to="/upload"
          className="hidden items-center gap-2 rounded-full border border-teal-400/50 bg-gradient-to-r from-teal-500/80 to-cyan-500/60 px-4 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(20,184,166,0.35)] transition-all hover:brightness-110 sm:inline-flex"
        >
          <UploadCloud className="h-3.5 w-3.5" />
          Upload Evidence
        </Link>
      }
    >
      <div className="space-y-5">
        {/* Quick actions strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            to="/cases"
            className="glass-card group flex items-center gap-4 rounded-2xl p-4 transition-all hover:border-teal-400/40"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 text-slate-950 shadow-[0_0_18px_rgba(45,212,191,0.3)]">
              <Plus className="h-5 w-5 stroke-[2.5]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white">Manage Cases</p>
              <p className="truncate text-xs text-ink-400">Create, search &amp; track status</p>
            </div>
            <ChevronRight className="h-4 w-4 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-300" />
          </Link>

          <Link
            to="/upload"
            className="glass-card group flex items-center gap-4 rounded-2xl p-4 transition-all hover:border-sky-400/40"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-500 text-slate-950 shadow-[0_0_18px_rgba(56,189,248,0.3)]">
              <UploadCloud className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white">Upload UFDR Data</p>
              <p className="truncate text-xs text-ink-400">Extract JSON, XML or CSV evidence</p>
            </div>
            <ChevronRight className="h-4 w-4 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-sky-300" />
          </Link>

          <Link
            to="/assistant"
            className="glass-card group flex items-center gap-4 rounded-2xl p-4 transition-all hover:border-violet-400/40"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-400 to-indigo-500 text-slate-950 shadow-[0_0_18px_rgba(167,139,250,0.3)]">
              <MessageSquareText className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white">Ask AI Assistant</p>
              <p className="truncate text-xs text-ink-400">Query evidence &amp; rank suspects</p>
            </div>
            <ChevronRight className="h-4 w-4 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-violet-300" />
          </Link>
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          <StatCard label="Total Cases" value={case_summary.total_cases} icon={FileText} accent />
          <StatCard label="Contacts" value={evidence_summary.total_contacts} icon={Users} iconColor="text-indigo-400" />
          <StatCard label="Calls" value={evidence_summary.total_calls} icon={Phone} iconColor="text-sky-400" />
          <StatCard label="Messages" value={evidence_summary.total_messages} icon={MessageSquare} iconColor="text-violet-400" />
          <StatCard label="Locations" value={evidence_summary.total_locations} icon={MapPin} iconColor="text-blue-400" />
          <StatCard label="Avg Risk" value={case_summary.avg_risk_score} icon={ShieldCheck} accent />
        </div>

        {/* Case status ring cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="glass-card flex items-center gap-4 rounded-2xl p-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-teal-400/70 bg-teal-500/10 text-teal-300 shadow-[0_0_20px_rgba(45,212,191,0.22)]">
              <FolderOpen className="h-6 w-6" />
            </div>
            <div>
              <p className="mono-tag text-ink-400">Open Cases</p>
              <p className="mt-0.5 font-display text-2xl font-bold text-white">{case_summary.open_cases}</p>
              <p className="text-xs text-ink-400">Awaiting active investigation</p>
            </div>
          </div>

          <div className="glass-card flex items-center gap-4 rounded-2xl p-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-sky-400/70 bg-sky-500/10 text-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.22)]">
              <History className="h-6 w-6" />
            </div>
            <div>
              <p className="mono-tag text-ink-400">In Progress</p>
              <p className="mt-0.5 font-display text-2xl font-bold text-white">{case_summary.in_progress_cases}</p>
              <p className="text-xs text-ink-400">Currently under analysis</p>
            </div>
          </div>

          <div className="glass-card flex items-center gap-4 rounded-2xl p-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-violet-400/70 bg-violet-500/10 text-violet-300 shadow-[0_0_20px_rgba(167,139,250,0.22)]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="mono-tag text-ink-400">Closed Cases</p>
              <p className="mt-0.5 font-display text-2xl font-bold text-white">{case_summary.closed_cases}</p>
              <p className="text-xs text-ink-400">Investigation completed</p>
            </div>
          </div>
        </div>

        {/* Charts grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Panel
            title={
              <span className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-500/15 text-teal-300">
                  <Phone className="h-3.5 w-3.5" />
                </span>
                Call Activity Trend
              </span>
            }
            subtitle="Extracted calls over time"
          >
            {!charts.call_trend.length ? (
              <Empty label="No call data yet" />
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={charts.call_trend}>
                  <defs>
                    <linearGradient id="callGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(148,163,184,0.08)" strokeDasharray="3 3" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                  <Tooltip contentStyle={TT_STYLE} />
                  <Area type="monotone" dataKey="count" stroke="#2dd4bf" strokeWidth={2.5} fill="url(#callGrad)" dot={{ r: 3.5, fill: "#2dd4bf", strokeWidth: 0 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Panel>

          <Panel
            title={
              <span className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
                  <MessageSquare className="h-3.5 w-3.5" />
                </span>
                Message Activity Trend
              </span>
            }
            subtitle="Extracted messages over time"
          >
            {!charts.message_trend.length ? (
              <Empty label="No message data yet" />
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={charts.message_trend}>
                  <defs>
                    <linearGradient id="msgGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(148,163,184,0.08)" strokeDasharray="3 3" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                  <Tooltip contentStyle={TT_STYLE} />
                  <Area type="monotone" dataKey="count" stroke="#a78bfa" strokeWidth={2.5} fill="url(#msgGrad)" dot={{ r: 3.5, fill: "#a78bfa", strokeWidth: 0 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Panel>

          <Panel title="Evidence Distribution" subtitle="Breakdown by evidence category">
            {charts.evidence_distribution.every((e) => e.count === 0) ? (
              <Empty label="No evidence yet" />
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={charts.evidence_distribution}
                    dataKey="count"
                    nameKey="type"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={3}
                    stroke="none"
                    label={(e) => e.type}
                  >
                    {charts.evidence_distribution.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TT_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Panel>

          <Panel title="Case Status Breakdown" subtitle="Cases grouped by workflow stage">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={[
                  { status: "Open", count: case_summary.open_cases },
                  { status: "In Progress", count: case_summary.in_progress_cases },
                  { status: "Closed", count: case_summary.closed_cases },
                ]}
              >
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2dd4bf" />
                    <stop offset="100%" stopColor="#0d9488" />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,0.08)" strokeDasharray="3 3" />
                <XAxis dataKey="status" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={TT_STYLE} />
                <Bar dataKey="count" fill="url(#barGrad)" radius={[8, 8, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          </Panel>
        </div>

        {/* Recent Cases widget */}
        <Panel
          title="Recent Cases"
          subtitle="Latest investigations in your workspace"
          action={
            <Link to="/cases" className="text-xs font-semibold text-teal-300 hover:underline">
              View all cases →
            </Link>
          }
          bodyClassName="p-0"
        >
          {recentCases.length === 0 ? (
            <Empty label="No cases created yet" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-white/[0.07] bg-white/[0.02] text-left text-xs font-semibold text-ink-400">
                  <tr>
                    <th className="px-5 py-3">Case #</th>
                    <th className="px-5 py-3">Title</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Risk</th>
                    <th className="px-5 py-3">Created</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {recentCases.map((c) => (
                    <tr
                      key={c._id || c.id}
                      onClick={() => navigate(`/cases/${c._id || c.id}`)}
                      className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs text-teal-300">{c.case_number}</td>
                      <td className="px-5 py-3.5 font-medium text-white">{c.title}</td>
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
      </div>
    </AppShell>
  );
}
