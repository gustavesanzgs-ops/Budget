import { useEffect, useState } from 'react';
import Modal from '../shared/Modal';

export const FREQUENCIES = [
  { value: 'monthly', label: 'Mensuel' },
  { value: 'yearly', label: 'Annuel' },
  { value: 'weekly', label: 'Hebdomadaire' },
];

function emptyForm(defaultAccountId) {
  return {
    name: '',
    amount: '',
    frequency: 'monthly',
    next_due_date: '',
    account_id: defaultAccountId ?? '',
    category_id: '',
  };
}

export default function SubscriptionFormModal({ open, onClose, onSubmit, initial, accounts, categories }) {
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open) {
      setForm(
        initial
          ? {
              name: initial.name,
              amount: String(initial.amount),
              frequency: initial.frequency,
              next_due_date: initial.next_due_date ?? '',
              account_id: initial.account_id,
              category_id: initial.category_id ?? '',
            }
          : emptyForm(accounts?.[0]?.id)
      );
      setError(null);
    }
  }, [open, initial, accounts]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.amount || !form.account_id) {
      setError('Nom, montant et compte sont requis');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        name: form.name,
        amount: Number(form.amount),
        frequency: form.frequency,
        next_due_date: form.next_due_date || null,
        account_id: Number(form.account_id),
        category_id: form.category_id === '' ? null : Number(form.category_id),
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? "Modifier l'abonnement" : 'Nouvel abonnement'} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">Nom</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="ex. Netflix"
            autoFocus
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Montant</label>
            <input
              type="number"
              step="0.01"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="13.49"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Fréquence</label>
            <select
              value={form.frequency}
              onChange={(e) => setForm({ ...form, frequency: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {FREQUENCIES.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Compte prélevé</label>
            <select
              value={form.account_id}
              onChange={(e) => setForm({ ...form, account_id: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {accounts?.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.bank_name} · {a.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Prochaine échéance</label>
            <input
              type="date"
              value={form.next_due_date}
              onChange={(e) => setForm({ ...form, next_due_date: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Catégorie</label>
          <select
            value={form.category_id}
            onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">Aucune</option>
            {categories?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        {error && <p className="text-sm text-rose-500">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {saving ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
