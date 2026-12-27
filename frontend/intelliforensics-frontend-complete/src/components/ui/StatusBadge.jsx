// src/components/ui/StatusBadge.jsx
const STYLES = {
  open: "border-teal-400/35 bg-teal-500/15 text-teal-200",
  in_progress: "border-sky-400/35 bg-sky-500/15 text-sky-200",
  closed: "border-violet-400/35 bg-violet-500/15 text-violet-200",
  archived: "border-slate-500/35 bg-slate-500/15 text-slate-300",
  pending: "border-slate-500/35 bg-slate-500/15 text-slate-300",
  processing: "border-amber-400/35 bg-amber-500/15 text-amber-200",
  completed: "border-teal-400/35 bg-teal-500/15 text-teal-200",
  failed: "border-rose-400/35 bg-rose-500/15 text-rose-200",
};

export default function StatusBadge({ status }) {
  const style = STYLES[status] || STYLES.pending;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${style}`}>
      {status?.replace(/_/g, " ")}
    </span>
  );
}
