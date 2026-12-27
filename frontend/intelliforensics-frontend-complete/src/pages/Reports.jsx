// src/pages/Reports.jsx
import { useState, useEffect, useCallback } from "react";
import { FileText, FileSpreadsheet, Download, Loader2 } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import Panel from "../components/ui/Panel";
import CasePicker from "../components/ui/CasePicker";
import { Loading, Empty, ErrorBanner } from "../components/ui/States";
import { ReportsApi } from "../api/cases";
import { useToast } from "../context/ToastContext";

export default function Reports() {
  const [caseId, setCaseId] = useState("");
  const [casesList, setCasesList] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(null);
  const [error, setError] = useState("");
  const { toast } = useToast();

  const currentCase = casesList.find((c) => (c._id || c.id) === caseId);

  const loadReports = useCallback(() => {
    if (!caseId) return;
    setLoading(true);
    ReportsApi.list(caseId)
      .then(setReports)
      .catch((err) => setError(err.response?.data?.message || "Failed to load reports"))
      .finally(() => setLoading(false));
  }, [caseId]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  async function handleGenerate(type) {
    setGenerating(type);
    setError("");
    try {
      if (type === "pdf") await ReportsApi.generatePdf(caseId);
      else await ReportsApi.generateExcel(caseId);
      toast(`${type.toUpperCase()} report generated successfully`, "success");
      loadReports();
    } catch (err) {
      const msg = err.response?.data?.message || `Failed to generate ${type} report`;
      setError(msg);
      toast(msg, "error");
    } finally {
      setGenerating(null);
    }
  }

  async function handleDownload(report) {
    try {
      const ext = report.report_type === "pdf" ? "pdf" : "xlsx";
      const prefix = currentCase?.case_number || "case";
      await ReportsApi.download(caseId, report._id || report.id, `${prefix}_${report.report_type}_report.${ext}`);
      toast("Download started", "success");
    } catch {
      toast("Failed to download report", "error");
    }
  }

  return (
    <AppShell title="Investigation Reports" subtitle="Export court-ready PDF forensic summaries">
      <CasePicker value={caseId} onChange={setCaseId} onCaseLoaded={setCasesList} />
      <ErrorBanner message={error} onDismiss={() => setError("")} />

      <Panel
        title="Generate New Report"
        subtitle="Includes case summary, communication analysis, flagged messages, risk assessment, and timeline."
      >
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handleGenerate("pdf")}
            disabled={!caseId || generating}
            className="flex items-center gap-2 rounded-lg bg-signal px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-signal-dim disabled:opacity-50"
          >
            {generating === "pdf" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
            Generate PDF Report
          </button>
        </div>
      </Panel>

      <div className="mt-6">
        <Panel title={`Generated Reports (${reports.length})`} bodyClassName="p-0">
          {loading ? (
            <Loading label="Loading reports..." />
          ) : reports.length === 0 ? (
            <Empty label="No reports generated yet." />
          ) : (
            <div className="divide-y divide-ink-700">
              {reports.map((r) => (
                <div key={r._id || r.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-ink-800/40">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                        r.report_type === "pdf" ? "bg-rose-500/15 text-rose-300" : "bg-teal-500/15 text-teal-200"
                      }`}
                    >
                      {r.report_type === "pdf" ? <FileText className="h-5 w-5" /> : <FileSpreadsheet className="h-5 w-5" />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold uppercase text-ink-100">{r.report_type} Report</p>
                      <p className="text-xs text-ink-400">{r.summary}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-ink-500">{new Date(r.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDownload(r)}
                    className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0b1220] px-3 py-1.5 text-xs font-medium text-ink-300 hover:border-signal hover:text-signal"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </button>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </AppShell>
  );
}
