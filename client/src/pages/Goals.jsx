import { useState } from 'react';
import { Plus, Flag } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { api } from '../api/client';
import GoalCard from '../components/goals/GoalCard';
import GoalFormModal from '../components/goals/GoalFormModal';
import ConfirmDialog from '../components/shared/ConfirmDialog';

export default function Goals() {
  const { data: goals, loading, reload } = useFetch(() => api.goals.list(), []);
  const { data: accounts } = useFetch(() => api.accounts.list(), []);

  const [formModal, setFormModal] = useState({ open: false, goal: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  async function handleSubmit(form) {
    if (formModal.goal) {
      await api.goals.update(formModal.goal.id, form);
    } else {
      await api.goals.create(form);
    }
    reload();
  }

  async function handleDelete() {
    await api.goals.remove(deleteTarget.id);
    reload();
  }

  async function handleContribute(goal, amount) {
    await api.goals.update(goal.id, { current_amount: goal.current_amount + amount });
    reload();
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={() => setFormModal({ open: true, goal: null })}
          className="flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2.5 transition-colors"
        >
          <Plus size={16} />
          Ajouter un objectif
        </button>
      </div>

      {!loading && goals?.length === 0 && (
        <div className="flex flex-col items-center justify-center text-center py-16 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
          <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-300 flex items-center justify-center mb-3">
            <Flag size={22} />
          </div>
          <h3 className="font-semibold mb-1">Aucun objectif pour l'instant</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 max-w-sm">
            Crée un objectif d'épargne pour suivre ta progression, ex. vacances, apport, fonds d'urgence.
          </p>
          <button
            onClick={() => setFormModal({ open: true, goal: null })}
            className="flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2.5 transition-colors"
          >
            <Plus size={16} />
            Ajouter un objectif
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {goals?.map((goal) => (
          <GoalCard
            key={goal.id}
            goal={goal}
            onEdit={(g) => setFormModal({ open: true, goal: g })}
            onDelete={(g) => setDeleteTarget(g)}
            onContribute={handleContribute}
          />
        ))}
      </div>

      <GoalFormModal
        open={formModal.open}
        onClose={() => setFormModal({ open: false, goal: null })}
        onSubmit={handleSubmit}
        initial={formModal.goal}
        accounts={accounts}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Supprimer l'objectif"
        message={`Supprimer "${deleteTarget?.name}" ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
      />
    </div>
  );
}
