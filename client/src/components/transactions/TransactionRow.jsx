import { Pencil, Trash2, ArrowLeftRight } from 'lucide-react';
import { getIcon } from '../../utils/iconMap';
import { formatCurrency, formatDate } from '../../utils/formatters';

function CategoryBadge({ t }) {
  const CategoryIcon = getIcon(t.category_icon);
  if (t.is_transfer) {
    return (
      <span className="flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full shrink-0 bg-sky-50 text-sky-600 dark:bg-sky-900/40 dark:text-sky-300">
        <ArrowLeftRight size={12} />
        Virement
      </span>
    );
  }
  return t.category_name ? (
    <span
      className="flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full shrink-0"
      style={{ backgroundColor: `${t.category_color}1a`, color: t.category_color }}
    >
      <CategoryIcon size={12} />
      {t.category_name}
    </span>
  ) : (
    <span className="text-xs font-medium px-2 py-1 rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500 shrink-0">
      Non catégorisé
    </span>
  );
}

function Amount({ t, className = '' }) {
  return (
    <span
      className={`text-sm font-semibold tabular-nums ${
        t.amount >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-200'
      } ${className}`}
    >
      {t.amount >= 0 ? '+' : ''}
      {formatCurrency(t.amount)}
    </span>
  );
}

function Actions({ t, onEdit, onDelete, className = '' }) {
  return (
    <div className={`items-center gap-1 shrink-0 ${className}`}>
      <button
        onClick={() => onEdit(t)}
        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
        aria-label="Modifier la transaction"
      >
        <Pencil size={14} />
      </button>
      <button
        onClick={() => onDelete(t)}
        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30"
        aria-label="Supprimer la transaction"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}

export default function TransactionRow({ transaction: t, onEdit, onDelete }) {
  return (
    <div className="rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60">
      <div className="flex flex-col gap-2 px-3 py-3">
        <div className="flex items-start justify-between gap-2">
          <span className="text-sm font-medium min-w-0 flex-1">{t.label}</span>
          <Amount t={t} className="shrink-0" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0 text-xs text-slate-400">
            <span className="shrink-0">{formatDate(t.date)}</span>
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: t.bank_color }} />
            <span className="truncate">
              {t.bank_name} · {t.account_name}
            </span>
          </div>
          <Actions t={t} onEdit={onEdit} onDelete={onDelete} className="flex" />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <CategoryBadge t={t} />
          {t.is_recurring ? (
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300 shrink-0">
              récurrent
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
