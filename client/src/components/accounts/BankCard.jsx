import { Pencil, Trash2, Plus, Wallet } from 'lucide-react';
import Card from '../shared/Card';
import { getIcon } from '../../utils/iconMap';
import { formatCurrency } from '../../utils/formatters';
import { ACCOUNT_TYPES } from './AccountFormModal';

function typeLabel(type) {
  return ACCOUNT_TYPES.find((t) => t.value === type)?.label || type;
}

export default function BankCard({ bank, accounts, onEditBank, onDeleteBank, onAddAccount, onEditAccount, onDeleteAccount }) {
  const BankIcon = getIcon(bank.icon);

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${bank.color}1a`, color: bank.color }}
          >
            <BankIcon size={20} />
          </div>
          <div className="min-w-0">
            <div className="font-semibold truncate">{bank.name}</div>
            <div className="text-sm text-slate-500 dark:text-slate-400 tabular-nums">
              {formatCurrency(bank.balance)}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onEditBank(bank)}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Modifier la banque"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => onDeleteBank(bank)}
            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30"
            aria-label="Supprimer la banque"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <div className="space-y-1">
        {accounts.length === 0 && (
          <p className="text-sm text-slate-400 dark:text-slate-500 py-2">Aucun compte pour cette banque.</p>
        )}
        {accounts.map((a) => (
          <div
            key={a.id}
            className="group flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                <Wallet size={15} />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium truncate">{a.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{typeLabel(a.type)}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-sm font-semibold tabular-nums">{formatCurrency(a.balance)}</span>
              <div className="hidden group-hover:flex items-center gap-1">
                <button
                  onClick={() => onEditAccount(a)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                  aria-label="Modifier le compte"
                >
                  <Pencil size={13} />
                </button>
                <button
                  onClick={() => onDeleteAccount(a)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30"
                  aria-label="Supprimer le compte"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => onAddAccount(bank.id)}
        className="mt-3 w-full flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-brand-600 hover:border-brand-300 dark:hover:text-brand-300 dark:hover:border-brand-700 py-2.5 transition-colors"
      >
        <Plus size={15} />
        Ajouter un compte
      </button>
    </Card>
  );
}
