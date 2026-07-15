import { useState } from 'react';
import { Pencil, Trash2, Target, Plus } from 'lucide-react';
import Card from '../shared/Card';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function GoalCard({ goal, onEdit, onDelete, onContribute }) {
  const [addingAmount, setAddingAmount] = useState(false);
  const [amount, setAmount] = useState('');

  const pct = goal.target_amount > 0 ? Math.min(100, Math.round((goal.current_amount / goal.target_amount) * 100)) : 0;
  const remaining = Math.max(0, goal.target_amount - goal.current_amount);
  const reached = goal.current_amount >= goal.target_amount;

  function submitContribution(e) {
    e.preventDefault();
    const n = Number(amount);
    if (!n || n <= 0) return;
    onContribute(goal, n);
    setAmount('');
    setAddingAmount(false);
  }

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${goal.color}1a`, color: goal.color }}
          >
            <Target size={20} />
          </div>
          <div className="min-w-0">
            <div className="font-semibold truncate">{goal.name}</div>
            {goal.account_name && <div className="text-xs text-slate-400 truncate">{goal.account_name}</div>}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onEdit(goal)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Modifier l'objectif"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDelete(goal)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30"
            aria-label="Supprimer l'objectif"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between mb-1.5">
          <span className="text-lg font-bold tabular-nums">{formatCurrency(goal.current_amount)}</span>
          <span className="text-xs text-slate-400">sur {formatCurrency(goal.target_amount)}</span>
        </div>
        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${pct}%`, backgroundColor: goal.color }}
          />
        </div>
        <div className="flex items-center justify-between mt-1.5 text-xs text-slate-400">
          <span>{pct}%</span>
          {goal.target_date && <span>Objectif : {formatDate(goal.target_date)}</span>}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
        {reached ? (
          <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">🎉 Objectif atteint !</span>
        ) : addingAmount ? (
          <form onSubmit={submitContribution} className="flex items-center gap-2">
            <input
              autoFocus
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Montant"
              className="w-full h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <button
              type="submit"
              className="px-2.5 h-8 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-medium shrink-0"
            >
              Ajouter
            </button>
            <button
              type="button"
              onClick={() => setAddingAmount(false)}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 shrink-0"
            >
              Annuler
            </button>
          </form>
        ) : (
          <button
            onClick={() => setAddingAmount(true)}
            className="flex items-center gap-1.5 text-sm font-medium text-brand-600 dark:text-brand-300 hover:underline"
          >
            <Plus size={14} />
            Ajouter un versement ({formatCurrency(remaining)} restants)
          </button>
        )}
      </div>
    </Card>
  );
}
