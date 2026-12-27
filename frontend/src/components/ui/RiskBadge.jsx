// src/components/ui/RiskBadge.jsx
export default function RiskBadge({ score }) {
  const value = Number(score) || 0;
  let colorClass = "border-teal-400/35 bg-teal-500/15 text-teal-200";
  let dotClass = "bg-teal-400";
  let label = "Low";
  if (value >= 70) {
    colorClass = "border-rose-400/35 bg-rose-500/15 text-rose-200";
    dotClass = "bg-rose-400";
    label = "Critical";
  } else if (value >= 40) {
    colorClass = "border-amber-400/35 bg-amber-500/15 text-amber-200";
    dotClass = "bg-amber-400";
    label = "Elevated";
  }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${colorClass}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {label} · {value}/100
    </span>
  );
}
