import { useEffect, useState } from 'react';
import Modal from '../shared/Modal';
import { toLocalDateString } from '../../utils/date';

function emptyForm(defaultAccountId) {
  return {
    account_id: defaultAccountId ?? '',
    date: toLocalDateString(new Date()),
    label: '',
    amount: '',
    category_id: '',
    notes: '',
    is_transfer: false,
  };
}

export default function TransactionFormModal({ open, onClose, onSubmit, initial, accounts, categories, defaultAccountId }) {
  const [form, setForm] = useState(emptyForm(defaultAccountId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open) {
      setForm(
        initial
          ? {
              account_id: initial.account_id,
              date: initial.date,
              label: initial.label,
              amount: String(initial.amount),
              category_id: initial.category_id ?? '',
              notes: initial.notes ?? '',
              is_transfer: !!initial.is_transfer,
            }
          : emptyForm(defaultAccountId ?? accounts?.[0]?.id)
      );
      setError(null);
    }
  }, [open, initial, defaultAccountId, accounts]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.account_id || !form.date || !form.label.trim() || form.amount === '') {
      setError('Compte, date, libellé et montant sont requis');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        account_id: Number(form.account_id),
        date: form.date,
        label: form.label,
        amount: Number(form.amount),
        category_id: form.is_transfer ? null : form.category_id === '' ? null : Number(form.category_id),
        notes: form.notes || null,
        is_transfer: form.is_transfer,
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Modifier la transaction' : 'Nouvelle transaction'} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">Compte</label>
          <select
            value={form.account_id}
            onChange={(e) => setForm({ ...form, account_id: e.target.value })}
            className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {accounts?.map((a) => (
              <option key={a.id} value={a.id}>
                {a.bank_name} · {a.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Libellé</label>
          <input
            type="text"
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="ex. Carrefour Market"
            autoFocus
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Date</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Montant</label>
            <input
              type="number"
              step="0.01"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="-25.90"
            />
          </div>
        </div>
        <p className="text-xs text-slate-400 -mt-2">Montant négatif = dépense, positif = revenu.</p>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={form.is_transfer}
            onChange={(e) => setForm({ ...form, is_transfer: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-brand-600 focus:ring-brand-500"
          />
          <span>Virement entre mes comptes</span>
        </label>
        {form.is_transfer && (
          <p className="text-xs text-slate-400 -mt-2">
            Ce montant sera exclu des revenus/dépenses dans les statistiques. Pour créer les deux mouvements liés
            automatiquement, utilise plutôt le bouton « Virement entre comptes ».
          </p>
        )}
        {!form.is_transfer && (
          <div>
            <label className="block text-sm font-medium mb-1.5">Catégorie</label>
            <select
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Auto (détection par mots-clés)</option>
              {categories?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label className="block text-sm font-medium mb-1.5">Notes (optionnel)</label>
          <input
            type="text"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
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
