import { useState } from 'react';
import { HelpCircle } from 'lucide-react';

export default function InfoTooltip({ text }) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="text-slate-400 hover:text-brand-500 transition-colors"
        onClick={() => setOpen((o) => !o)}
        aria-label="Plus d'informations"
      >
        <HelpCircle size={14} />
      </button>
      {open && (
        <span className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 rounded-lg bg-slate-900 text-white text-xs leading-relaxed p-2.5 shadow-lg dark:bg-slate-700">
          {text}
          <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900 dark:border-t-slate-700" />
        </span>
      )}
    </span>
  );
}
