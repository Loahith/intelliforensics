// src/pages/AIAssistant.jsx
import { useState, useRef, useEffect } from "react";
import {
  Send, Sparkles, RefreshCw, Bot, User, ShieldAlert, Copy, Check, Trash2,
} from "lucide-react";
import AppShell from "../components/layout/AppShell";
import CasePicker from "../components/ui/CasePicker";
import Panel from "../components/ui/Panel";
import { ErrorBanner, Loading, Empty } from "../components/ui/States";
import { AiApi } from "../api/cases";
import { useToast } from "../context/ToastContext";

const SUGGESTED_QUERIES = [
  "Who communicated most frequently?",
  "Show suspicious messages",
  "Which locations were visited?",
  "Generate a suspect summary",
];

// Safe inline markdown renderer (pure React JSX — no dangerouslySetInnerHTML)
function renderInline(text, keyPrefix = "") {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, idx) => {
    if (tok.startsWith("**") && tok.endsWith("**") && tok.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-ink-100">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith("`") && tok.endsWith("`") && tok.length > 2) {
      return (
        <code
          key={`${keyPrefix}-c-${idx}`}
          className="rounded bg-ink-800 px-1.5 py-0.5 font-mono text-[12px] text-signal-dim"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <span key={`${keyPrefix}-t-${idx}`}>{tok}</span>;
  });
}

function renderAnswer(text) {
  const lines = String(text || "").split("\n");
  const elements = [];
  let tableBuffer = [];
  let i = 0;

  function flushTable() {
    if (tableBuffer.length < 2) {
      tableBuffer.forEach((l, idx) =>
        elements.push(
          <p key={`p-${i}-${idx}`} className="mb-1 text-sm text-ink-200">
            {renderInline(l, `pt-${i}-${idx}`)}
          </p>
        )
      );
      tableBuffer = [];
      return;
    }
    const headers = tableBuffer[0].split("|").map((h) => h.trim()).filter(Boolean);
    const dataRows = tableBuffer
      .slice(1)
      .filter((row) => !/^\|?[\s\-:|]+\|?$/.test(row.trim()))
      .map((row) => row.split("|").map((c) => c.trim()).filter(Boolean))
      .filter((r) => r.length > 0);

    elements.push(
      <div key={`table-${i}`} className="my-2.5 overflow-x-auto rounded-lg border border-ink-700">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-ink-800">
              {headers.map((h, hi) => (
                <th key={hi} className="border-b border-ink-700 px-3 py-2 text-left font-semibold text-ink-100">
                  {renderInline(h, `th-${i}-${hi}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-700 bg-[#0e1627]">
            {dataRows.map((row, ri) => (
              <tr key={ri} className={ri % 2 === 1 ? "bg-ink-800/40" : ""}>
                {row.map((cell, ci) => (
                  <td key={ci} className="px-3 py-2 text-ink-200">
                    {renderInline(cell, `td-${i}-${ri}-${ci}`)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
    tableBuffer = [];
  }

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (trimmed.startsWith("|")) {
      tableBuffer.push(line);
    } else {
      if (tableBuffer.length > 0) flushTable();
      if (trimmed.startsWith("### ") || trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
        const content = trimmed.replace(/^#+\s*/, "");
        elements.push(
          <h4 key={i} className="mt-2.5 mb-1 font-display text-sm font-semibold text-ink-100">
            {renderInline(content, `h-${i}`)}
          </h4>
        );
      } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        elements.push(
          <li key={i} className="ml-4 list-disc text-sm leading-relaxed text-ink-200">
            {renderInline(trimmed.slice(2), `li-${i}`)}
          </li>
        );
      } else if (trimmed.toUpperCase().startsWith("ALERT")) {
        elements.push(
          <div key={i} className="my-2 rounded-lg border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-sm font-medium text-rose-200">
            {renderInline(trimmed, `al-${i}`)}
          </div>
        );
      } else if (trimmed === "") {
        elements.push(<div key={i} className="h-2" />);
      } else {
        elements.push(
          <p key={i} className="text-sm leading-relaxed text-ink-200">
            {renderInline(line, `p-${i}`)}
          </p>
        );
      }
    }
    i++;
  }
  if (tableBuffer.length > 0) flushTable();
  return elements;
}

function SuspectRanking({ caseId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    AiApi.suspectRanking(caseId)
      .then(setData)
      .catch((err) => setError(err.response?.data?.message || "Failed to load suspect ranking"))
      .finally(() => setLoading(false));
  }, [caseId]);

  if (loading) return <Loading label="Ranking suspects..." />;
  if (error) return <ErrorBanner message={error} />;
  if (!data || data.suspects.length === 0) return <Empty label="No contacts to rank. Upload evidence first." />;

  const RISK_COLOR = {
    Critical: "text-rose-300",
    Elevated: "text-amber-300",
    Low: "text-teal-300",
    None: "text-ink-400",
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-ink-700">
      <table className="w-full text-sm">
        <thead className="bg-ink-800/70 text-left text-xs font-semibold text-ink-400">
          <tr>
            <th className="px-3.5 py-2.5">#</th>
            <th className="px-3.5 py-2.5">Contact</th>
            <th className="px-3.5 py-2.5">Phone</th>
            <th className="px-3.5 py-2.5">Score</th>
            <th className="px-3.5 py-2.5">Risk</th>
            <th className="px-3.5 py-2.5">Calls</th>
            <th className="px-3.5 py-2.5">Msgs</th>
            <th className="px-3.5 py-2.5">Flagged</th>
            <th className="px-3.5 py-2.5">Night</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-700">
          {data.suspects.map((s, idx) => (
            <tr key={s.id} className={s.risk_level === "Critical" ? "bg-rose-500/150/10" : "hover:bg-ink-800/40"}>
              <td className="px-3.5 py-2.5 font-mono text-xs text-ink-400">{idx + 1}</td>
              <td className="px-3.5 py-2.5 font-medium text-ink-100">
                {s.name}
                {s.is_suspect && (
                  <span className="ml-1.5 rounded-full border border-rose-400/35 bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200">
                    SUSPECT
                  </span>
                )}
              </td>
              <td className="px-3.5 py-2.5 font-mono text-xs text-ink-400">{s.phone || "—"}</td>
              <td className="px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-16 overflow-hidden rounded-full bg-ink-800">
                    <div
                      className={`h-full rounded-full ${
                        s.composite_score >= 70 ? "bg-rose-500/150" : s.composite_score >= 40 ? "bg-amber-500/150" : "bg-teal-500/150"
                      }`}
                      style={{ width: `${Math.min(100, s.composite_score)}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-ink-200">{s.composite_score}</span>
                </div>
              </td>
              <td className={`px-3.5 py-2.5 text-xs font-semibold ${RISK_COLOR[s.risk_level]}`}>{s.risk_level}</td>
              <td className="px-3.5 py-2.5 text-ink-400">{s.call_count}</td>
              <td className="px-3.5 py-2.5 text-ink-400">{s.message_count}</td>
              <td className="px-3.5 py-2.5 font-medium text-rose-300">{s.flagged_messages || 0}</td>
              <td className="px-3.5 py-2.5 font-medium text-amber-300">{s.night_activity || 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AIAssistant() {
  const [caseId, setCaseId] = useState("");
  const [messagesByCase, setMessagesByCase] = useState({});
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("chat");
  const [copiedIdx, setCopiedIdx] = useState(null);
  const bottomRef = useRef(null);
  const { toast } = useToast();

  const messages = messagesByCase[caseId] || [];

  function appendMessage(targetCaseId, msg) {
    setMessagesByCase((prev) => ({
      ...prev,
      [targetCaseId]: [...(prev[targetCaseId] || []), msg],
    }));
  }

  function clearChat() {
    if (!caseId) return;
    setMessagesByCase((prev) => ({ ...prev, [caseId]: [] }));
    toast("Chat cleared", "info");
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sending]);

  async function handleBuildIndex() {
    if (!caseId) return;
    setIndexing(true);
    setError("");
    try {
      const result = await AiApi.buildIndex(caseId);
      appendMessage(caseId, { role: "system", text: `Evidence index rebuilt: ${result.indexed} chunks ready.` });
      toast("Evidence index built successfully", "success");
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to build index";
      setError(msg);
      toast(msg, "error");
    } finally {
      setIndexing(false);
    }
  }

  async function sendQuestion(question) {
    if (!caseId) {
      setError("Select a case first.");
      return;
    }
    if (!question.trim()) return;
    const currentCase = caseId;
    appendMessage(currentCase, { role: "user", text: question });
    setInput("");
    setSending(true);
    setError("");
    try {
      const result = await AiApi.chat(currentCase, question);
      appendMessage(currentCase, { role: "assistant", text: result.answer, sources: result.sources });
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to get a response";
      appendMessage(currentCase, { role: "error", text: msg });
      toast(msg, "error");
    } finally {
      setSending(false);
    }
  }

  function handleCopy(text, idx) {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1500);
    });
  }

  return (
    <AppShell title="AI Investigation Assistant" subtitle="Query indexed case evidence using natural language or review suspect rankings">
      <CasePicker value={caseId} onChange={(id) => { setCaseId(id); setError(""); }} />
      <ErrorBanner message={error} onDismiss={() => setError("")} />

      <div className="mb-4 flex gap-1 border-b border-ink-700 pb-2">
        {[
          { key: "chat", label: "AI Chatbot" },
          { key: "suspects", label: "Suspect Ranking" },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === key ? "bg-teal-500/15 text-signal-dim" : "text-ink-400 hover:bg-ink-800 hover:text-ink-100"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === "suspects" && caseId && (
        <Panel
          title={
            <span className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-300" />
              Suspect Priority Ranking
            </span>
          }
          subtitle="Composite risk: flagged messages (×10) + interactions (×2) + night activity (×5) + long calls (×3)"
        >
          <SuspectRanking caseId={caseId} />
        </Panel>
      )}

      {activeTab === "chat" && (
        <div className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0b1220] shadow-glow" style={{ height: "580px" }}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-700 px-5 py-3.5">
            <div>
              <h2 className="font-display text-sm font-semibold text-ink-100">Ask the Evidence</h2>
              <p className="text-[11px] text-ink-400">Indexes automatically on first question if needed.</p>
            </div>
            <div className="flex items-center gap-2">
              {messages.length > 0 && (
                <button
                  onClick={clearChat}
                  className="flex items-center gap-1.5 rounded-lg border border-ink-700 px-2.5 py-1.5 text-xs font-medium text-ink-400 hover:border-rose-400/35 hover:bg-rose-500/15 hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
              <button
                onClick={handleBuildIndex}
                disabled={!caseId || indexing}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0b1220] px-3 py-1.5 text-xs font-medium text-ink-300 hover:border-signal hover:text-signal disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${indexing ? "animate-spin" : ""}`} />
                {indexing ? "Building..." : "Rebuild Index"}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-[#050a14]/70 p-5">
            <div className="flex flex-col gap-4">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-center text-ink-400">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500/15 text-signal">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-semibold text-ink-100">Ready to analyze your case</p>
                  <p className="mt-1 max-w-sm text-xs text-ink-400">
                    Ask a question about calls, messages, contacts, locations, or browser history.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    {SUGGESTED_QUERIES.map((q) => (
                      <button
                        key={q}
                        onClick={() => sendQuestion(q)}
                        className="rounded-full border border-ink-700 bg-[#0e1627] px-3.5 py-1.5 text-xs font-medium text-ink-300 shadow-sm transition-colors hover:border-signal hover:text-signal-dim"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m, i) => (
                <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  {m.role !== "user" && (
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-500/20 text-signal-dim">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}
                  <div
                    style={{ maxWidth: "76%", wordBreak: "break-word", overflowWrap: "anywhere" }}
                    className={`rounded-2xl px-4 py-3 text-sm ${
                      m.role === "user"
                        ? "bg-signal text-white shadow-sm"
                        : m.role === "error"
                        ? "border border-rose-400/35 bg-rose-500/15 text-rose-200"
                        : m.role === "system"
                        ? "border border-ink-700 bg-[#0e1627] text-xs italic text-ink-400"
                        : "border border-ink-700 bg-[#0e1627] text-ink-100 shadow-glow"
                    }`}
                  >
                    {m.role === "assistant" ? (
                      <div>
                        {renderAnswer(m.text)}
                        <div className="mt-2 flex items-center justify-end">
                          <button
                            onClick={() => handleCopy(m.text, i)}
                            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-ink-400 hover:bg-ink-800 hover:text-ink-100"
                          >
                            {copiedIdx === i ? <Check className="h-3 w-3 text-signal" /> : <Copy className="h-3 w-3" />}
                            {copiedIdx === i ? "Copied" : "Copy"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{m.text}</p>
                    )}
                    {m.sources && m.sources.length > 0 && (
                      <details className="mt-2 border-t border-ink-700 pt-2">
                        <summary className="cursor-pointer text-[11px] font-medium text-ink-400 hover:text-ink-100">
                          {m.sources.length} evidence source(s)
                        </summary>
                        <ul className="mt-1.5 space-y-1">
                          {m.sources.map((s, j) => (
                            <li key={j} className="font-mono text-[11px] text-ink-400">
                              [{s.type}] {s.excerpt?.slice(0, 120)}
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </div>
                  {m.role === "user" && (
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-ink-200">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))}

              {sending && (
                <div className="flex items-center gap-2 text-xs font-medium text-ink-400">
                  <Bot className="h-4 w-4 animate-pulse text-signal" /> Analyzing evidence...
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex gap-2.5 border-t border-white/10 bg-[#0b1220] p-4"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about this case's evidence..."
              className="flex-1 rounded-lg border border-white/10 bg-[#0b1220] px-3.5 py-2.5 text-sm text-ink-100 outline-none placeholder:text-ink-500 focus:border-signal"
            />
            <button
              type="submit"
              disabled={sending || !caseId}
              className="flex items-center gap-1.5 rounded-lg bg-signal px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-signal-dim disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      )}
    </AppShell>
  );
}
