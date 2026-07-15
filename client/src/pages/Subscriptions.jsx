import { useState } from 'react';
import { Plus, Repeat, Wallet, AlertTriangle } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { api } from '../api/client';
import Card from '../components/shared/Card';
import InfoTooltip from '../components/shared/InfoTooltip';
import ConfirmDialog from '../components/shared/ConfirmDialog';
import SubscriptionCard from '../components/subscriptions/SubscriptionCard';
import SubscriptionFormModal from '../components/subscriptions/SubscriptionFormModal';
import { formatCurrency } from '../utils/formatters';
import { toLocalDateString } from '../utils/date';

function monthlyEquivalent(sub) {
  if (sub.frequency === 'yearly') return sub.amount / 12;
  if (sub.frequency === 'weekly') return sub.amount * 4.33;
  return sub.amount;
}

export default function Subscriptions() {
  const { data: subs, loading, reload } = useFetch(() => api.subscriptions.list(), []);
  const { data: accounts } = useFetch(() => api.accounts.list(), []);
  const { data: categories } = useFetch(() => api.categories.list(), []);

  const [formModal, setFormModal] = useState({ open: false, sub: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const active = subs?.filter((s) => s.status === 'active') ?? [];
  const monthlyTotal = active.reduce((sum, s) => sum + monthlyEquivalent(s), 0);
  const yearlyTotal = monthlyTotal * 12;
  const staleCount = active.filter(
    (s) => !s.last_verified_at || (Date.now() - new Date(s.last_verified_at).getTime()) / 86400000 > 90
  ).length;

  async function handleSubmit(form) {
    if (formModal.sub) {
      await api.subscriptions.update(formModal.sub.id, form);
    } else {
      await api.subscriptions.create(form);
    }
    reload();
  }

  async function handleDelete() {
    await api.subscriptions.remove(deleteTarget.id);
    reload();
  }

  async function handleVerify(sub) {
    await api.subscriptions.update(sub.id, { last_verified_at: toLocalDateString(new Date()) });
    reload();
  }

  async function handleToggleStatus(sub) {
    await api.subscriptions.update(sub.id, { status: sub.status === 'active' ? 'cancelled' : 'active' });
    reload();
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4">
        <Card className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
            <Wallet size={20} />
          </div>
          <div>
            <div className="flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              Coût mensuel total
              <InfoTooltip text="Somme des abonnements actifs, ramenés à un équivalent mensuel." />
            </div>
            <div className="text-xl font-bold tabular-nums">{formatCurrency(monthlyTotal)}</div>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
            <Repeat size={20} />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Coût annuel estimé</div>
            <div className="text-xl font-bold tabular-nums">{formatCurrency(yearlyTotal)}</div>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300">
            <AlertTriangle size={20} />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">À vérifier</div>
            <div className="text-xl font-bold tabular-nums">{staleCount}</div>
          </div>
        </Card>
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => setFormModal({ open: true, sub: null })}
          className="flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2.5 transition-colors"
        >
          <Plus size={16} />
          Ajouter un abonnement
        </button>
      </div>

      {!loading && subs?.length === 0 && (
        <div className="flex flex-col items-center justify-center text-center py-16 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
          <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-300 flex items-center justify-center mb-3">
            <Repeat size={22} />
          </div>
          <h3 className="font-semibold mb-1">Aucun abonnement</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 max-w-sm">
            Ajoute tes abonnements pour suivre leur coût et repérer les doublons.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {subs?.map((sub) => (
          <SubscriptionCard
            key={sub.id}
            sub={sub}
            onEdit={(s) => setFormModal({ open: true, sub: s })}
            onDelete={(s) => setDeleteTarget(s)}
            onVerify={handleVerify}
            onToggleStatus={handleToggleStatus}
          />
        ))}
      </div>

      <SubscriptionFormModal
        open={formModal.open}
        onClose={() => setFormModal({ open: false, sub: null })}
        onSubmit={handleSubmit}
        initial={formModal.sub}
        accounts={accounts}
        categories={categories}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Supprimer l'abonnement"
        message={`Supprimer "${deleteTarget?.name}" ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
      />
    </div>
  );
}
