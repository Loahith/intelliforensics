// src/components/ui/States.jsx
import { Loader2, Inbox, AlertCircle, X } from "lucide-react";

export function Loading({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-ink-400">
      <Loader2 className="h-5 w-5 animate-spin text-teal-400" />
      <span className="font-mono text-xs">{label}</span>
    </div>
  );
}

export function Empty({ label = "No data found", action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2.5 py-14 text-center text-ink-400">
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-ink-400">
        <Inbox className="h-5 w-5" />
      </div>
      <span className="text-sm font-medium text-ink-300">{label}</span>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button onClick={onDismiss} className="text-rose-300/70 hover:text-rose-200" aria-label="Dismiss error">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
