// src/components/ui/Panel.jsx
export default function Panel({ title, subtitle, action, children, className = "", bodyClassName = "p-5" }) {
  return (
    <div className={`glass-card rounded-2xl shadow-glow ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-5 py-4">
          <div>
            {title && <h2 className="font-display text-sm font-semibold text-white">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-ink-400">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}
