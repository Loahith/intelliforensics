// src/context/ToastContext.jsx
import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

const ICONS = {
  success: <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-300" />,
  error: <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />,
  info: <Info className="h-4 w-4 shrink-0 text-sky-400" />,
};

const STYLES = {
  success: "border-teal-400/35 bg-[#0c1a24] text-white",
  error: "border-rose-400/35 bg-[#1c101b] text-white",
  info: "border-white/15 bg-[#0e1627] text-white",
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, type = "info", duration = 3500) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), duration);
  }, []);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-slide-in flex items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-xl ${STYLES[t.type] || STYLES.info}`}
            style={{ minWidth: 260, maxWidth: 390 }}
          >
            {ICONS[t.type] || ICONS.info}
            <span className="flex-1 text-[13px] font-medium">{t.message}</span>
            <button onClick={() => dismiss(t.id)} className="text-ink-400 hover:text-white" aria-label="Dismiss notification">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
