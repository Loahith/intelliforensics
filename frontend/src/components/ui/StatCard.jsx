// src/components/ui/StatCard.jsx
export default function StatCard({ label, value, icon: Icon, accent = false, iconColor = "text-sky-400", hint }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-5 transition-all hover:translate-y-[-1px] ${
        accent ? "accent-teal-card" : "glass-card hover:border-white/20"
      }`}
    >
      {/* Subtle watermark icon in corner */}
      {Icon && !accent && (
        <Icon className="pointer-events-none absolute -bottom-2 -right-2 h-16 w-16 text-white/[0.04]" />
      )}

      {accent ? (
        <div className="flex flex-col items-start">
          {Icon && (
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-teal-400/15 text-teal-300">
              <Icon className="h-5 w-5" />
            </div>
          )}
          <p className="font-display text-3xl font-bold tracking-tight text-white">{value ?? 0}</p>
          <p className="mt-1 text-xs font-medium text-teal-200/80">{label}</p>
        </div>
      ) : (
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <p className="mono-tag text-ink-400">{label}</p>
            {Icon && <Icon className={`h-5 w-5 shrink-0 ${iconColor}`} />}
          </div>
          <p className="mt-4 font-display text-3xl font-bold tracking-tight text-white">{value ?? 0}</p>
          {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
        </div>
      )}
    </div>
  );
}
