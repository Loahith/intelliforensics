// src/pages/CaseDetails.jsx
import { useEffect, useState, useCallback, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft, Users, Phone, MessageSquare, MapPin, Globe,
  Download, StickyNote, Plus, Trash2, ChevronLeft, ChevronRight,
  Clock, Network, MessageSquareText, FileBarChart, Search,
} from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

import AppShell from "../components/layout/AppShell";
import Panel from "../components/ui/Panel";
import StatusBadge from "../components/ui/StatusBadge";
import RiskBadge from "../components/ui/RiskBadge";
import { Loading, Empty, ErrorBanner } from "../components/ui/States";
import { CasesApi, SearchApi, NotesApi, AiApi } from "../api/cases";
import { useToast } from "../context/ToastContext";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const TABS = [
  { key: "messages", label: "Messages", icon: MessageSquare },
  { key: "calls", label: "Calls", icon: Phone },
  { key: "contacts", label: "Contacts", icon: Users },
  { key: "locations", label: "Locations", icon: MapPin },
  { key: "browser_history", label: "Browser History", icon: Globe },
  { key: "timeline", label: "Timeline", icon: Clock },
];

const PAGE_SIZE = 50;

function exportToCsv(data, filename) {
  if (!data?.length) return;
  const keys = Object.keys(data[0]).filter((k) => !["_id", "__v", "case_id", "contact_id"].includes(k));
  const header = keys.join(",");
  const rows = data.map((row) => keys.map((k) => JSON.stringify(row[k] ?? "")).join(","));
  const csv = [header, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function Pagination({ page, total, limit, onPage }) {
  const totalPages = Math.ceil((total || 0) / limit);
  if (totalPages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between border-t border-ink-700 pt-3">
      <span className="text-xs text-ink-400">
        Page {page} of {totalPages} ({total} total)
      </span>
      <div className="flex gap-2">
        <button
          onClick={() => onPage(page - 1)}
          disabled={page === 1}
          className="rounded-md border border-white/10 bg-[#0b1220] px-2.5 py-1.5 text-xs text-ink-300 hover:border-signal hover:text-signal disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => onPage(page + 1)}
          disabled={page === totalPages}
          className="rounded-md border border-white/10 bg-[#0b1220] px-2.5 py-1.5 text-xs text-ink-300 hover:border-signal hover:text-signal disabled:opacity-40"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function NotesPanel({ caseId, evidenceType, evidenceId }) {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (open) NotesApi.list(caseId, evidenceType, evidenceId).then(setNotes).catch(() => {});
  }, [open, caseId, evidenceType, evidenceId]);

  async function addNote(e) {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      await NotesApi.create(caseId, { evidenceType, evidenceId, noteText: text.trim() });
      const updated = await NotesApi.list(caseId, evidenceType, evidenceId);
      setNotes(updated);
      setText("");
      toast("Note added", "success");
    } catch {
      toast("Failed to add note", "error");
    }
  }

  async function deleteNote(noteId) {
    try {
      await NotesApi.delete(caseId, noteId);
      setNotes((n) => n.filter((x) => x._id !== noteId));
      toast("Note deleted", "info");
    } catch {
      toast("Failed to delete note", "error");
    }
  }

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-ink-400 hover:bg-ink-800 hover:text-signal"
        title="Investigator notes"
      >
        <StickyNote className="h-3.5 w-3.5" />
        {notes.length > 0 && !open ? notes.length : ""}
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-1 w-72 rounded-xl border border-white/10 bg-[#0b1220] p-3 shadow-card">
          <p className="mb-2 text-xs font-semibold text-ink-100">Notes</p>
          {notes.length === 0 && <p className="mb-2 text-[11px] text-ink-400">No notes yet</p>}
          {notes.map((n) => (
            <div key={n._id} className="mb-1.5 flex items-start justify-between rounded-lg bg-ink-800 px-2.5 py-2">
              <div>
                <p className="text-xs text-ink-100">{n.note_text}</p>
                <p className="text-[10px] text-ink-400">{n.created_by?.name || "You"}</p>
              </div>
              <button onClick={() => deleteNote(n._id)} className="ml-2 text-ink-400 hover:text-danger">
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
          <form onSubmit={addNote} className="mt-2 flex gap-1.5">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add note..."
              className="flex-1 rounded-md border border-white/10 bg-[#0b1220] px-2.5 py-1.5 text-xs text-ink-100 outline-none focus:border-signal"
            />
            <button type="submit" className="rounded-md bg-signal px-2.5 py-1.5 text-white hover:bg-signal-dim">
              <Plus className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function FlaggedSummary({ caseId }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    AiApi.suspiciousActivity(caseId).then(setData).catch(() => {});
  }, [caseId]);
  if (!data) return null;

  const tone =
    data.risk_score >= 70 ? "text-rose-300" : data.risk_score >= 40 ? "text-amber-300" : "text-teal-300";

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div className="rounded-xl border border-white/10 bg-[#0b1220] p-4 text-center shadow-glow">
        <p className="mono-tag text-ink-400">Risk Score</p>
        <p className={`mt-1 font-display text-2xl font-bold ${tone}`}>{data.risk_score}</p>
      </div>
      <div className="rounded-xl border border-white/10 bg-[#0b1220] p-4 text-center shadow-glow">
        <p className="mono-tag text-ink-400">Flagged Msgs</p>
        <p className="mt-1 font-display text-2xl font-bold text-rose-300">{data.flagged_message_count}</p>
      </div>
      <div className="rounded-xl border border-white/10 bg-[#0b1220] p-4 text-center shadow-glow">
        <p className="mono-tag text-ink-400">Total Msgs</p>
        <p className="mt-1 font-display text-2xl font-bold text-ink-100">{data.total_message_count}</p>
      </div>
      <div className="rounded-xl border border-white/10 bg-[#0b1220] p-4 text-center shadow-glow">
        <p className="mono-tag text-ink-400">Alert Level</p>
        <p className={`mt-1.5 font-display text-lg font-bold ${tone}`}>
          {data.risk_score >= 70 ? "CRITICAL" : data.risk_score >= 40 ? "ELEVATED" : "LOW"}
        </p>
      </div>
    </div>
  );
}

function LocationMap({ locations }) {
  if (!locations.length) return <Empty label="No location data" />;
  const center = [locations[0].latitude, locations[0].longitude];
  const trail = locations.map((l) => [l.latitude, l.longitude]);
  return (
    <div className="h-80 w-full overflow-hidden rounded-xl border border-ink-700">
      <MapContainer center={center} zoom={11} style={{ height: "100%", width: "100%" }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
        <Polyline positions={trail} color="#14b8a6" weight={2.5} opacity={0.75} />
        {locations.map((l, i) => (
          <Marker key={i} position={[l.latitude, l.longitude]}>
            <Popup>
              <div className="text-xs">
                <p className="font-semibold text-slate-900">{l.address || "Unknown location"}</p>
                <p className="text-slate-500">{new Date(l.recorded_at).toLocaleString()}</p>
                <p className="text-slate-500">Source: {l.source || "N/A"}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

function TimelineVisual({ caseId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const PER_PAGE = 30;

  useEffect(() => {
    AiApi.timeline(caseId).then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [caseId]);

  if (loading) return <Loading label="Building timeline..." />;
  if (!data || !data.timeline.length) return <Empty label="No timeline events yet" />;

  const total = data.timeline.length;
  const paged = data.timeline.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const COLORS = {
    call: "border-teal-400/35 bg-teal-500/15 text-teal-100",
    message: "border-amber-400/35 bg-amber-500/15 text-amber-100",
    location: "border-sky-400/35 bg-sky-500/15 text-sky-100",
    media: "border-violet-400/35 bg-violet-500/15 text-violet-100",
    browser_history: "border-white/10 bg-white/[0.04] text-ink-100",
  };

  return (
    <div>
      <div className="relative ml-4 space-y-3 border-l-2 border-ink-700">
        {paged.map((e, i) => (
          <div key={i} className="relative pl-6">
            <div className="absolute -left-[9px] top-3 h-4 w-4 rounded-full border-2 border-signal bg-[#0e1627]" />
            <div className={`rounded-lg border px-3.5 py-2.5 ${COLORS[e.type] || COLORS.browser_history}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="mono-tag font-semibold">{e.type.replace("_", " ")}</span>
                <span className="font-mono text-[11px] opacity-75">{new Date(e.event_time).toLocaleString()}</span>
              </div>
              <p className="mt-1 text-xs">{e.description}</p>
            </div>
          </div>
        ))}
      </div>
      <Pagination page={page} total={total} limit={PER_PAGE} onPage={setPage} />
    </div>
  );
}

const STATUS_FLOW = ["open", "in_progress", "closed", "archived"];

function StatusControls({ caseId, currentStatus, onUpdated }) {
  const { toast } = useToast();
  const [updating, setUpdating] = useState(false);

  async function changeStatus(status) {
    setUpdating(true);
    try {
      await CasesApi.updateStatus(caseId, status);
      toast(`Case status updated to ${status.replace("_", " ")}`, "success");
      onUpdated(status);
    } catch {
      toast("Failed to update status", "error");
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {STATUS_FLOW.filter((s) => s !== currentStatus).map((s) => (
        <button
          key={s}
          onClick={() => changeStatus(s)}
          disabled={updating}
          className="rounded-lg border border-ink-700 bg-ink-800/70 px-3 py-1.5 text-xs font-medium capitalize text-ink-300 transition-colors hover:border-signal hover:bg-teal-500/15 hover:text-signal-dim disabled:opacity-50"
        >
          → {s.replace("_", " ")}
        </button>
      ))}
    </div>
  );
}

export default function CaseDetails() {
  const { id } = useParams();
  const [caseData, setCaseData] = useState(null);
  const [evidence, setEvidence] = useState(null);
  const [activeTab, setActiveTab] = useState("messages");
  const [filterText, setFilterText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  const loadEvidence = useCallback(
    (pg = 1) => SearchApi.keyword(id, { page: pg, limit: PAGE_SIZE }),
    [id]
  );

  useEffect(() => {
    setLoading(true);
    Promise.all([CasesApi.get(id), loadEvidence(1)])
      .then(([c, ev]) => {
        setCaseData(c);
        setEvidence(ev);
      })
      .catch((err) => setError(err.response?.data?.message || "Failed to load case"))
      .finally(() => setLoading(false));
  }, [id, loadEvidence]);

  async function handlePageChange(newPage) {
    setPage(newPage);
    const ev = await loadEvidence(newPage);
    setEvidence(ev);
  }

  const q = filterText.trim().toLowerCase();

  const filteredMessages = useMemo(
    () =>
      (evidence?.messages || []).filter(
        (m) =>
          !q ||
          (m.contact_name || "").toLowerCase().includes(q) ||
          (m.content || "").toLowerCase().includes(q) ||
          (m.platform || "").toLowerCase().includes(q)
      ),
    [evidence, q]
  );

  const filteredCalls = useMemo(
    () =>
      (evidence?.calls || []).filter(
        (c) =>
          !q ||
          (c.phone_number || "").toLowerCase().includes(q) ||
          (c.call_type || "").toLowerCase().includes(q)
      ),
    [evidence, q]
  );

  const filteredContacts = useMemo(
    () =>
      (evidence?.contacts || []).filter(
        (c) =>
          !q ||
          (c.name || "").toLowerCase().includes(q) ||
          (c.phone || "").toLowerCase().includes(q) ||
          (c.email || "").toLowerCase().includes(q)
      ),
    [evidence, q]
  );

  if (loading) {
    return (
      <AppShell title="Case Details">
        <Loading label="Loading case..." />
      </AppShell>
    );
  }

  return (
    <AppShell
      title={caseData?.case_number || "Case Details"}
      subtitle={caseData?.title}
    >
      <Link to="/cases" className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-400 hover:text-signal">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to cases
      </Link>
      <ErrorBanner message={error} onDismiss={() => setError("")} />

      {caseData && (
        <div className="space-y-6">
          {/* Case header */}
          <Panel>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex-1">
                <p className="mono-tag text-signal-dim">{caseData.case_number}</p>
                <h2 className="mt-1 font-display text-xl font-bold text-ink-100">{caseData.title}</h2>
                {caseData.description && <p className="mt-1.5 max-w-2xl text-sm text-ink-400">{caseData.description}</p>}
                <p className="mt-2 text-xs text-ink-400">Device: <span className="font-medium text-ink-200">{caseData.device_info || "N/A"}</span></p>
                <StatusControls
                  caseId={id}
                  currentStatus={caseData.status}
                  onUpdated={(status) => setCaseData((prev) => ({ ...prev, status }))}
                />
              </div>
              <div className="flex flex-col items-end gap-2">
                <StatusBadge status={caseData.status} />
                <RiskBadge score={caseData.risk_score} />
                <div className="mt-2 flex flex-wrap justify-end gap-2">
                  <Link
                    to="/graph"
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0b1220] px-2.5 py-1.5 text-xs font-medium text-ink-300 hover:border-signal hover:text-signal"
                  >
                    <Network className="h-3.5 w-3.5" /> Map
                  </Link>
                  <Link
                    to="/assistant"
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0b1220] px-2.5 py-1.5 text-xs font-medium text-ink-300 hover:border-signal hover:text-signal"
                  >
                    <MessageSquareText className="h-3.5 w-3.5" /> Ask AI
                  </Link>
                  <Link
                    to="/reports"
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0b1220] px-2.5 py-1.5 text-xs font-medium text-ink-300 hover:border-signal hover:text-signal"
                  >
                    <FileBarChart className="h-3.5 w-3.5" /> Reports
                  </Link>
                </div>
              </div>
            </div>
          </Panel>

          <FlaggedSummary caseId={id} />

          {evidence && (
            <Panel>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-ink-700 pb-3">
                <div className="flex gap-1 overflow-x-auto">
                  {TABS.map(({ key, label, icon: Icon }) => (
                    <button
                      key={key}
                      onClick={() => {
                        setActiveTab(key);
                        setPage(1);
                        setFilterText("");
                      }}
                      className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                        activeTab === key
                          ? "bg-teal-500/15 text-signal-dim"
                          : "text-ink-400 hover:bg-ink-800 hover:text-ink-100"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                      {key !== "timeline" && (
                        <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-ink-400 ring-1 ring-ink-700">
                          {evidence[`${key}_total`] ?? evidence[key]?.length ?? 0}
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                {["messages", "calls", "contacts"].includes(activeTab) && (
                  <div className="relative w-full max-w-xs">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" />
                    <input
                      value={filterText}
                      onChange={(e) => setFilterText(e.target.value)}
                      placeholder={`Filter ${activeTab}...`}
                      className="w-full rounded-lg border border-white/10 bg-[#0b1220] py-1.5 pl-8 pr-3 text-xs text-ink-100 outline-none focus:border-signal"
                    />
                  </div>
                )}
              </div>

              {activeTab === "messages" && (
                <>
                  <div className="mb-3 flex justify-end">
                    <button
                      onClick={() => exportToCsv(filteredMessages, `${caseData.case_number}_messages.csv`)}
                      className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0b1220] px-3 py-1.5 text-xs font-medium text-ink-300 hover:border-signal hover:text-signal"
                    >
                      <Download className="h-3.5 w-3.5" /> Export CSV
                    </button>
                  </div>
                  {!filteredMessages.length ? (
                    <Empty label="No messages match your filter" />
                  ) : (
                    <div className="overflow-x-auto rounded-lg border border-ink-700">
                      <table className="w-full text-sm">
                        <thead className="bg-ink-800/70 text-left text-xs font-semibold text-ink-400">
                          <tr>
                            <th className="px-3 py-2.5">Contact</th>
                            <th className="px-3 py-2.5">Platform</th>
                            <th className="px-3 py-2.5">Direction</th>
                            <th className="px-3 py-2.5">Content</th>
                            <th className="px-3 py-2.5">Sent At</th>
                            <th className="px-3 py-2.5">Flag</th>
                            <th className="px-3 py-2.5">Notes</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-ink-700">
                          {filteredMessages.map((m) => (
                            <tr key={m._id} className={m.is_flagged ? "bg-rose-500/150/10" : "hover:bg-ink-800/40"}>
                              <td className="px-3 py-2.5 font-medium text-ink-100">{m.contact_name || "Unknown"}</td>
                              <td className="px-3 py-2.5 capitalize text-ink-400">{m.platform}</td>
                              <td className="px-3 py-2.5 capitalize text-ink-400">{m.direction}</td>
                              <td className="max-w-xs truncate px-3 py-2.5 text-ink-200">{m.content}</td>
                              <td className="px-3 py-2.5 font-mono text-xs text-ink-400">{new Date(m.sent_at).toLocaleString()}</td>
                              <td className="px-3 py-2.5">
                                {m.is_flagged && (
                                  <span className="rounded-full border border-rose-400/35 bg-rose-500/15 px-2 py-0.5 text-xs font-medium text-rose-200">
                                    Flagged
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-2.5"><NotesPanel caseId={id} evidenceType="message" evidenceId={m._id} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <Pagination page={page} total={evidence.messages_total} limit={PAGE_SIZE} onPage={handlePageChange} />
                </>
              )}

              {activeTab === "calls" && (
                <>
                  <div className="mb-3 flex justify-end">
                    <button
                      onClick={() => exportToCsv(filteredCalls, `${caseData.case_number}_calls.csv`)}
                      className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0b1220] px-3 py-1.5 text-xs font-medium text-ink-300 hover:border-signal hover:text-signal"
                    >
                      <Download className="h-3.5 w-3.5" /> Export CSV
                    </button>
                  </div>
                  {!filteredCalls.length ? (
                    <Empty label="No calls found" />
                  ) : (
                    <div className="overflow-x-auto rounded-lg border border-ink-700">
                      <table className="w-full text-sm">
                        <thead className="bg-ink-800/70 text-left text-xs font-semibold text-ink-400">
                          <tr>
                            <th className="px-3 py-2.5">Contact</th>
                            <th className="px-3 py-2.5">Type</th>
                            <th className="px-3 py-2.5">Duration</th>
                            <th className="px-3 py-2.5">Time</th>
                            <th className="px-3 py-2.5">Notes</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-ink-700">
                          {filteredCalls.map((c) => (
                            <tr key={c._id} className="hover:bg-ink-800/40">
                              <td className="px-3 py-2.5 font-medium text-ink-100">{c.phone_number || "Unknown"}</td>
                              <td className="px-3 py-2.5 capitalize text-ink-400">{c.call_type}</td>
                              <td className="px-3 py-2.5 text-ink-300">{c.duration_secs}s</td>
                              <td className="px-3 py-2.5 font-mono text-xs text-ink-400">{new Date(c.call_time).toLocaleString()}</td>
                              <td className="px-3 py-2.5"><NotesPanel caseId={id} evidenceType="call" evidenceId={c._id} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <Pagination page={page} total={evidence.calls_total} limit={PAGE_SIZE} onPage={handlePageChange} />
                </>
              )}

              {activeTab === "contacts" && (
                <>
                  <div className="mb-3 flex justify-end">
                    <button
                      onClick={() => exportToCsv(filteredContacts, `${caseData.case_number}_contacts.csv`)}
                      className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0b1220] px-3 py-1.5 text-xs font-medium text-ink-300 hover:border-signal hover:text-signal"
                    >
                      <Download className="h-3.5 w-3.5" /> Export CSV
                    </button>
                  </div>
                  {!filteredContacts.length ? (
                    <Empty label="No contacts found" />
                  ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {filteredContacts.map((c) => (
                        <div key={c._id} className="relative rounded-xl border border-white/10 bg-[#0b1220] p-4 shadow-glow">
                          <p className="text-sm font-semibold text-ink-100">{c.name || "Unknown"}</p>
                          <p className="mt-0.5 font-mono text-xs text-ink-400">{c.phone}</p>
                          {c.email && <p className="mt-0.5 text-xs text-ink-400">{c.email}</p>}
                          {!!c.is_suspect && (
                            <span className="mt-2 inline-block rounded-full border border-rose-400/35 bg-rose-500/15 px-2 py-0.5 text-xs font-medium text-rose-200">
                              Suspect
                            </span>
                          )}
                          <div className="absolute right-2.5 top-2.5">
                            <NotesPanel caseId={id} evidenceType="contact" evidenceId={c._id} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <Pagination page={page} total={evidence.contacts_total} limit={PAGE_SIZE} onPage={handlePageChange} />
                </>
              )}

              {activeTab === "locations" && (
                <>
                  <div className="mb-3 flex justify-end">
                    <button
                      onClick={() => exportToCsv(evidence.locations, `${caseData.case_number}_locations.csv`)}
                      className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0b1220] px-3 py-1.5 text-xs font-medium text-ink-300 hover:border-signal hover:text-signal"
                    >
                      <Download className="h-3.5 w-3.5" /> Export CSV
                    </button>
                  </div>
                  <LocationMap locations={evidence.locations} />
                  <div className="mt-4 overflow-x-auto rounded-lg border border-ink-700">
                    <table className="w-full text-sm">
                      <thead className="bg-ink-800/70 text-left text-xs font-semibold text-ink-400">
                        <tr>
                          <th className="px-3 py-2.5">Address</th>
                          <th className="px-3 py-2.5">Coordinates</th>
                          <th className="px-3 py-2.5">Source</th>
                          <th className="px-3 py-2.5">Recorded At</th>
                          <th className="px-3 py-2.5">Notes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-ink-700">
                        {evidence.locations.map((l) => (
                          <tr key={l._id} className="hover:bg-ink-800/40">
                            <td className="px-3 py-2.5 font-medium text-ink-100">{l.address || "—"}</td>
                            <td className="px-3 py-2.5 font-mono text-xs text-ink-400">{l.latitude}, {l.longitude}</td>
                            <td className="px-3 py-2.5 text-ink-400">{l.source || "—"}</td>
                            <td className="px-3 py-2.5 font-mono text-xs text-ink-400">{new Date(l.recorded_at).toLocaleString()}</td>
                            <td className="px-3 py-2.5"><NotesPanel caseId={id} evidenceType="location" evidenceId={l._id} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {activeTab === "browser_history" && (
                <>
                  <div className="mb-3 flex justify-end">
                    <button
                      onClick={() => exportToCsv(evidence.browser_history, `${caseData.case_number}_browser_history.csv`)}
                      className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0b1220] px-3 py-1.5 text-xs font-medium text-ink-300 hover:border-signal hover:text-signal"
                    >
                      <Download className="h-3.5 w-3.5" /> Export CSV
                    </button>
                  </div>
                  {!evidence.browser_history.length ? (
                    <Empty label="No browser history" />
                  ) : (
                    <div className="overflow-x-auto rounded-lg border border-ink-700">
                      <table className="w-full text-sm">
                        <thead className="bg-ink-800/70 text-left text-xs font-semibold text-ink-400">
                          <tr>
                            <th className="px-3 py-2.5">Title</th>
                            <th className="px-3 py-2.5">URL</th>
                            <th className="px-3 py-2.5">Visited At</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-ink-700">
                          {evidence.browser_history.map((b) => (
                            <tr key={b._id} className="hover:bg-ink-800/40">
                              <td className="px-3 py-2.5 font-medium text-ink-100">{b.title || "—"}</td>
                              <td className="max-w-xs truncate px-3 py-2.5 text-ink-400">{b.url}</td>
                              <td className="px-3 py-2.5 font-mono text-xs text-ink-400">{new Date(b.visited_at).toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <Pagination page={page} total={evidence.browser_history_total} limit={PAGE_SIZE} onPage={handlePageChange} />
                </>
              )}

              {activeTab === "timeline" && <TimelineVisual caseId={id} />}
            </Panel>
          )}
        </div>
      )}
    </AppShell>
  );
}
