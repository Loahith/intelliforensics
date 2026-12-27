// src/components/ui/CasePicker.jsx
import { useEffect, useState } from "react";
import { FolderSearch } from "lucide-react";
import { Link } from "react-router-dom";
import { CasesApi } from "../../api/cases";

export default function CasePicker({ value, onChange, onCaseLoaded }) {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    CasesApi.list()
      .then((list) => {
        setCases(list);
        if (onCaseLoaded) onCaseLoaded(list);
        if (!value && list.length > 0) onChange(list[0]._id || list[0].id);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mb-5 flex flex-wrap items-end gap-3">
      <div className="w-full max-w-md">
        <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-300">
          <FolderSearch className="h-3.5 w-3.5 text-teal-400" />
          Active Case
        </label>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={loading}
          className="w-full rounded-xl border border-white/10 bg-[#0b1220] px-3.5 py-2.5 text-sm text-white outline-none transition-colors focus:border-teal-400/60 disabled:opacity-60"
        >
          {loading && <option>Loading cases...</option>}
          {!loading && cases.length === 0 && <option value="">No cases available</option>}
          {cases.map((c) => (
            <option key={c._id || c.id} value={c._id || c.id}>
              {c.case_number} — {c.title}
            </option>
          ))}
        </select>
      </div>
      {!loading && cases.length === 0 && (
        <Link to="/cases" className="mb-2.5 text-xs font-medium text-teal-300 hover:underline">
          Create a case first →
        </Link>
      )}
    </div>
  );
}
