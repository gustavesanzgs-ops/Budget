import { Pencil, Trash2, CheckCircle2, AlertTriangle, Repeat } from 'lucide-react';
import Card from '../shared/Card';
import { getIcon } from '../../utils/iconMap';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { FREQUENCIES } from './SubscriptionFormModal';

function frequencyLabel(freq) {
  return FREQUENCIES.find((f) => f.value === freq)?.label || freq;
}

function daysSince(dateStr) {
  if (!dateStr) return Infinity;
  const diff = Date.now() - new Date(dateStr).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export default function SubscriptionCard({ sub, onEdit, onDelete, onVerify, onToggleStatus }) {
  const Icon = sub.category_icon ? getIcon(sub.category_icon) : Repeat;
  const stale = sub.status === 'active' && daysSince(sub.last_verified_at) > 90;
  const cancelled = sub.status === 'cancelled';

  return (
    <Card className={cancelled ? 'opacity-60' : ''}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: `${sub.category_color || '#6366f1'}1a`,
              color: sub.category_color || '#6366f1',
            }}
          >
            <Icon size={20} />
          </div>
          <div className="min-w-0">
            <div className="font-semibold truncate">{sub.name}</div>
            <div className="text-sm text-slate-500 dark:text-slate-400">
              {formatCurrency(sub.amount)} / {frequencyLabel(sub.frequency).toLowerCase()}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onEdit(sub)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Modifier l'abonnement"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDelete(sub)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30"
            aria-label="Supprimer l'abonnement"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="mt-3 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center justify-between">
          <span>Compte</span>
          <span className="font-medium text-slate-700 dark:text-slate-300">
            {sub.bank_name} · {sub.account_name}
          </span>
        </div>
        {sub.next_due_date && (
          <div className="flex items-center justify-between">
            <span>Prochaine échéance</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">{formatDate(sub.next_due_date)}</span>
          </div>
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        {stale ? (
          <span className="flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
            <AlertTriangle size={13} />
            À vérifier
          </span>
        ) : (
          <span className="text-xs text-slate-400">
            {sub.last_verified_at ? `Vérifié le ${formatDate(sub.last_verified_at)}` : 'Jamais vérifié'}
          </span>
        )}
        <div className="flex items-center gap-2 shrink-0">
          {sub.status === 'active' && (
            <button
              onClick={() => onVerify(sub)}
              className="flex items-center gap-1 text-xs font-medium text-brand-600 dark:text-brand-300 hover:underline"
            >
              <CheckCircle2 size={13} />
              Vérifier
            </button>
          )}
          <button
            onClick={() => onToggleStatus(sub)}
            className={`text-xs font-medium px-2 py-1 rounded-full ${
              cancelled
                ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300'
            }`}
          >
            {cancelled ? 'Résilié' : 'Actif'}
          </button>
        </div>
      </div>
    </Card>
  );
}
