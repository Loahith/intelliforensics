// src/pages/UploadCenter.jsx
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { UploadCloud, FileText, CheckCircle2, Sparkles, X, ArrowRight } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import Panel from "../components/ui/Panel";
import { ErrorBanner } from "../components/ui/States";
import { CasesApi } from "../api/cases";
import { useToast } from "../context/ToastContext";

const CSV_EVIDENCE_TYPES = ["contacts", "calls", "messages", "locations", "media", "browser_history"];

export default function UploadCenter() {
  const [cases, setCases] = useState([]);
  const [selectedCase, setSelectedCase] = useState("");
  const [file, setFile] = useState(null);
  const [evidenceType, setEvidenceType] = useState("contacts");
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    CasesApi.list().then(setCases).catch(() => {});
  }, []);

  const isCsv = file && file.name.toLowerCase().endsWith(".csv");

  function handleFileSelect(selected) {
    setFile(selected);
    setResult(null);
    setError("");
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) handleFileSelect(dropped);
  }

  async function handleUpload() {
    if (!selectedCase) {
      setError("Select a case first.");
      return;
    }
    if (!file) {
      setError("Choose a UFDR file (.xml, .json, or .csv).");
      return;
    }
    setUploading(true);
    setError("");
    setProgress(0);
    try {
      const response = await CasesApi.upload(selectedCase, file, isCsv ? evidenceType : null, setProgress);
      setResult(response.data.summary);
      toast("Evidence extracted successfully! AI analysis running in background...", "success", 5000);
    } catch (err) {
      const msg = err.response?.data?.message || "Upload failed";
      setError(msg);
      toast(msg, "error");
    } finally {
      setUploading(false);
    }
  }

  return (
    <AppShell title="Upload Center" subtitle="Import UFDR extraction files for automated parsing and AI analysis">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel title="UFDR File Upload" subtitle="Supported formats: JSON, XML, and CSV">
            <ErrorBanner message={error} onDismiss={() => setError("")} />

            <div className="mb-5">
              <label className="mb-1.5 block text-xs font-semibold text-ink-300">Target Case *</label>
              <select
                value={selectedCase}
                onChange={(e) => setSelectedCase(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-3 py-2.5 text-sm text-ink-100 outline-none focus:border-signal"
              >
                <option value="">Select a case...</option>
                {cases.map((c) => (
                  <option key={c._id || c.id} value={c._id || c.id}>
                    {c.case_number} — {c.title}
                  </option>
                ))}
              </select>
              {cases.length === 0 && (
                <p className="mt-1.5 text-xs text-ink-400">
                  No cases yet —{" "}
                  <button onClick={() => navigate("/cases")} className="font-semibold text-signal hover:underline">
                    create one first
                  </button>
                  .
                </p>
              )}
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed py-14 text-center transition-colors ${
                dragOver
                  ? "border-signal bg-teal-500/15"
                  : "border-ink-600 bg-ink-800/40 hover:border-signal/70 hover:bg-ink-800/70"
              }`}
            >
              <div className={`mb-3 flex h-12 w-12 items-center justify-center rounded-full ${dragOver ? "bg-teal-500/20 text-signal" : "bg-[#0e1627] text-ink-400 shadow-sm"}`}>
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-ink-100">Drag & drop your UFDR file here</p>
              <p className="mono-tag mt-1 text-ink-400">or click to browse — .xml / .json / .csv</p>
              <input
                ref={inputRef}
                type="file"
                accept=".xml,.json,.csv"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              />
            </div>

            {file && (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-ink-700 bg-ink-800/60 px-4 py-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/20 text-signal-dim">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-100">{file.name}</p>
                  <p className="text-xs text-ink-400">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <button
                  onClick={() => {
                    setFile(null);
                    setResult(null);
                  }}
                  className="rounded-md p-1 text-ink-400 hover:bg-white/10 hover:text-danger"
                  aria-label="Remove file"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {isCsv && (
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-semibold text-ink-300">Evidence Type (required for CSV)</label>
                <select
                  value={evidenceType}
                  onChange={(e) => setEvidenceType(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-3 py-2.5 text-sm text-ink-100 outline-none focus:border-signal"
                >
                  {CSV_EVIDENCE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {uploading && (
              <div className="mt-4">
                <div className="h-2 w-full overflow-hidden rounded-full bg-ink-800">
                  <div className="h-full rounded-full bg-signal transition-all" style={{ width: `${progress}%` }} />
                </div>
                <p className="mt-1.5 text-xs font-medium text-ink-400">Uploading & extracting evidence... {progress}%</p>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={uploading}
              className="mt-5 w-full rounded-lg bg-signal py-2.5 text-sm font-semibold text-white transition-colors hover:bg-signal-dim disabled:opacity-50"
            >
              {uploading ? "Processing..." : "Upload & Extract Evidence"}
            </button>

            {result && (
              <div className="mt-5 space-y-3">
                <div className="rounded-xl border border-teal-400/35 bg-teal-500/10 p-4">
                  <div className="mb-2.5 flex items-center gap-2 text-teal-200">
                    <CheckCircle2 className="h-4 w-4" />
                    <p className="text-sm font-semibold">Evidence extracted successfully</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                    {Object.entries(result)
                      .filter(([k]) => k !== "errors" && k !== "auto_analysis")
                      .map(([key, val]) => (
                        <div key={key} className="rounded-lg border border-teal-400/25 bg-[#0e1627] px-3 py-2">
                          <span className="capitalize text-ink-400">{key.replace("_", " ")}: </span>
                          <span className="font-semibold text-ink-100">
                            {typeof val === "object" ? `${val.inserted ?? 0} inserted` : val}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-ink-700 bg-ink-800/60 px-4 py-3">
                  <Sparkles className="h-4 w-4 shrink-0 text-signal" />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-ink-100">AI Auto-Analysis triggered</p>
                    <p className="text-[11px] text-ink-400">
                      Communication analysis, risk scoring, and timeline are running in the background.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    onClick={() => navigate(`/cases/${selectedCase}`)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-signal px-3.5 py-2 text-xs font-semibold text-white hover:bg-signal-dim"
                  >
                    View case evidence <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => navigate("/assistant")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0b1220] px-3.5 py-2 text-xs font-semibold text-ink-200 hover:border-signal hover:text-signal"
                  >
                    Open AI Assistant
                  </button>
                </div>
              </div>
            )}
          </Panel>
        </div>

        <Panel title="Format Guide" subtitle="How evidence files are processed">
          <div className="space-y-4 text-xs text-ink-300">
            <div className="rounded-lg bg-ink-800/70 p-3">
              <p className="mb-1 font-semibold text-ink-100">JSON / XML</p>
              <p className="leading-relaxed">
                One file carries all evidence: contacts, calls, messages, locations, media_files, and browser_history.
              </p>
            </div>
            <div className="rounded-lg bg-ink-800/70 p-3">
              <p className="mb-1 font-semibold text-ink-100">CSV</p>
              <p className="leading-relaxed">
                One evidence type per file — select the matching type after choosing your CSV.
              </p>
            </div>
            <div className="rounded-lg bg-ink-800/70 p-3">
              <p className="mb-1 font-semibold text-ink-100">Auto-Analysis</p>
              <p className="leading-relaxed">
                After every upload, all 5 AI analyses run automatically in the background — no manual trigger needed.
              </p>
            </div>
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}
