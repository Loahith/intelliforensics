// src/pages/AdminPanel.jsx
import { useState, useEffect } from "react";
import { Users, FolderKanban, FileBarChart, ScrollText, Cpu, Power, Search } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import Panel from "../components/ui/Panel";
import StatusBadge from "../components/ui/StatusBadge";
import RiskBadge from "../components/ui/RiskBadge";
import { Loading, Empty } from "../components/ui/States";
import { AdminApi } from "../api/cases";
import { useToast } from "../context/ToastContext";

const TABS = [
  { key: "users", label: "Users", icon: Users },
  { key: "cases", label: "Cases", icon: FolderKanban },
  { key: "reports", label: "Reports", icon: FileBarChart },
  { key: "logs", label: "Activity Logs", icon: ScrollText },
  { key: "ai", label: "AI Usage", icon: Cpu },
];

function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const { toast } = useToast();

  function load() {
    setLoading(true);
    AdminApi.listUsers().then(setUsers).finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function toggleStatus(user) {
    try {
      await AdminApi.setUserStatus(user._id || user.id, !user.is_active);
      toast(`User ${user.is_active ? "disabled" : "enabled"}`, "success");
      load();
    } catch {
      toast("Failed to update user status", "error");
    }
  }

  const filtered = users.filter((u) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.name || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      (u.department || "").toLowerCase().includes(q)
    );
  });

  if (loading) return <Loading label="Loading users..." />;
  if (!users.length) return <Empty label="No users found" />;

  return (
    <div className="space-y-3">
      <div className="relative max-w-xs">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search users..."
          className="w-full rounded-lg border border-white/10 bg-[#0b1220] py-1.5 pl-8 pr-3 text-xs text-ink-100 outline-none focus:border-signal"
        />
      </div>
      <div className="overflow-x-auto rounded-lg border border-ink-700">
        <table className="w-full text-sm">
          <thead className="bg-ink-800/70 text-left text-xs font-semibold text-ink-400">
            <tr>
              <th className="px-4 py-2.5">Name</th>
              <th className="px-4 py-2.5">Email</th>
              <th className="px-4 py-2.5">Role</th>
              <th className="px-4 py-2.5">Department</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-700">
            {filtered.map((u) => (
              <tr key={u._id || u.id} className="hover:bg-ink-800/40">
                <td className="px-4 py-2.5 font-medium text-ink-100">{u.name}</td>
                <td className="px-4 py-2.5 text-ink-400">{u.email}</td>
                <td className="px-4 py-2.5 capitalize text-ink-300">{u.role}</td>
                <td className="px-4 py-2.5 text-ink-400">{u.department || "—"}</td>
                <td className="px-4 py-2.5">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-xs font-medium ${
                      u.is_active
                        ? "border-teal-400/35 bg-teal-500/15 text-teal-200"
                        : "border-rose-400/35 bg-rose-500/15 text-rose-200"
                    }`}
                  >
                    {u.is_active ? "Active" : "Disabled"}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right">
                  <button
                    onClick={() => toggleStatus(u)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0b1220] px-2.5 py-1 text-xs font-medium text-ink-300 hover:border-signal hover:text-signal"
                  >
                    <Power className="h-3 w-3" />
                    {u.is_active ? "Disable" : "Enable"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CasesTab() {
  const [cases, setCases] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  function load() {
    setLoading(true);
    Promise.all([AdminApi.listCases(), AdminApi.listUsers()])
      .then(([c, u]) => {
        setCases(c);
        setUsers(u);
      })
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function handleAssign(caseId, assignedTo) {
    try {
      await AdminApi.assignCase(caseId, assignedTo || null);
      toast("Case assignment updated", "success");
      load();
    } catch {
      toast("Failed to assign case", "error");
    }
  }

  if (loading) return <Loading label="Loading cases..." />;
  if (!cases.length) return <Empty label="No cases in the system yet" />;

  return (
    <div className="overflow-x-auto rounded-lg border border-ink-700">
      <table className="w-full text-sm">
        <thead className="bg-ink-800/70 text-left text-xs font-semibold text-ink-400">
          <tr>
            <th className="px-4 py-2.5">Case #</th>
            <th className="px-4 py-2.5">Title</th>
            <th className="px-4 py-2.5">Created By</th>
            <th className="px-4 py-2.5">Assigned To</th>
            <th className="px-4 py-2.5">Status</th>
            <th className="px-4 py-2.5">Risk</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-700">
          {cases.map((c) => (
            <tr key={c._id || c.id} className="hover:bg-ink-800/40">
              <td className="px-4 py-2.5 font-mono text-xs text-ink-300">{c.case_number}</td>
              <td className="px-4 py-2.5 font-medium text-ink-100">{c.title}</td>
              <td className="px-4 py-2.5 text-ink-400">{c.created_by?.name || "—"}</td>
              <td className="px-4 py-2.5">
                <select
                  value={c.assigned_to?._id || c.assigned_to?.id || ""}
                  onChange={(e) => handleAssign(c._id || c.id, e.target.value)}
                  className="rounded-md border border-white/10 bg-[#0b1220] px-2 py-1 text-xs text-ink-100 outline-none focus:border-signal"
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u._id || u.id} value={u._id || u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </td>
              <td className="px-4 py-2.5"><StatusBadge status={c.status} /></td>
              <td className="px-4 py-2.5"><RiskBadge score={c.risk_score} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ReportsTab() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    AdminApi.listReports().then(setReports).finally(() => setLoading(false));
  }, []);
  if (loading) return <Loading label="Loading reports..." />;
  if (!reports.length) return <Empty label="No reports generated yet" />;
  return (
    <div className="overflow-x-auto rounded-lg border border-ink-700">
      <table className="w-full text-sm">
        <thead className="bg-ink-800/70 text-left text-xs font-semibold text-ink-400">
          <tr>
            <th className="px-4 py-2.5">Case</th>
            <th className="px-4 py-2.5">Type</th>
            <th className="px-4 py-2.5">Generated By</th>
            <th className="px-4 py-2.5">Summary</th>
            <th className="px-4 py-2.5">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-700">
          {reports.map((r) => (
            <tr key={r._id || r.id} className="hover:bg-ink-800/40">
              <td className="px-4 py-2.5 font-mono text-xs text-ink-300">{r.case_id?.case_number || "—"}</td>
              <td className="px-4 py-2.5 font-medium uppercase text-ink-300">{r.report_type}</td>
              <td className="px-4 py-2.5 text-ink-400">{r.generated_by?.name || "—"}</td>
              <td className="px-4 py-2.5 text-ink-100">{r.summary}</td>
              <td className="px-4 py-2.5 font-mono text-xs text-ink-400">{new Date(r.created_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function LogsTab() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    AdminApi.listLogs(150).then(setLogs).finally(() => setLoading(false));
  }, []);
  if (loading) return <Loading label="Loading activity logs..." />;
  if (!logs.length) return <Empty label="No activity recorded yet" />;
  return (
    <div className="max-h-96 space-y-1 overflow-y-auto rounded-lg border border-ink-700 bg-ink-800/40 p-2 font-mono text-xs">
      {logs.map((l) => (
        <div key={l._id || l.id} className="flex gap-3 rounded px-2 py-1.5 text-ink-300 hover:bg-white/10">
          <span className="shrink-0 text-ink-500">{new Date(l.created_at).toLocaleString()}</span>
          <span className="shrink-0 font-semibold text-signal-dim">{l.action}</span>
          <span className="shrink-0 text-ink-400">{l.user_id?.name || "system"}</span>
          {l.case_id?.case_number && <span className="text-ink-500">[{l.case_id.case_number}]</span>}
          <span className="truncate text-ink-400">{l.details}</span>
        </div>
      ))}
    </div>
  );
}

function AiUsageTab() {
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    AdminApi.aiUsage().then(setUsage).finally(() => setLoading(false));
  }, []);
  if (loading) return <Loading label="Loading AI usage stats..." />;
  if (!usage || usage.usage.length === 0) return <Empty label="No AI analyses run yet" />;
  return (
    <div>
      <p className="mb-3 text-sm text-ink-300">
        Total AI analysis runs: <span className="font-bold text-signal-dim">{usage.total_runs}</span>
      </p>
      <div className="overflow-x-auto rounded-lg border border-ink-700">
        <table className="w-full text-sm">
          <thead className="bg-ink-800/70 text-left text-xs font-semibold text-ink-400">
            <tr>
              <th className="px-4 py-2.5">Analysis Type</th>
              <th className="px-4 py-2.5">Run Count</th>
              <th className="px-4 py-2.5">Last Run</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-700">
            {usage.usage.map((u) => (
              <tr key={u.analysis_type} className="hover:bg-ink-800/40">
                <td className="px-4 py-2.5 font-medium capitalize text-ink-100">{u.analysis_type.replace(/_/g, " ")}</td>
                <td className="px-4 py-2.5 font-semibold text-signal-dim">{u.run_count}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-ink-400">{new Date(u.last_run).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminPanel() {
  const [tab, setTab] = useState("users");
  return (
    <AppShell title="Admin Control Center" subtitle="Manage investigators, case assignments, audit logs, and AI usage">
      <Panel>
        <div className="mb-5 flex gap-1 overflow-x-auto border-b border-ink-700 pb-2">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                tab === key ? "bg-teal-500/15 text-signal-dim" : "text-ink-400 hover:bg-ink-800 hover:text-ink-100"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
        {tab === "users" && <UsersTab />}
        {tab === "cases" && <CasesTab />}
        {tab === "reports" && <ReportsTab />}
        {tab === "logs" && <LogsTab />}
        {tab === "ai" && <AiUsageTab />}
      </Panel>
    </AppShell>
  );
}
