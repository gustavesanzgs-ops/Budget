import { useEffect, useState } from 'react';
import Modal from '../shared/Modal';
import { toLocalDateString } from '../../utils/date';

function emptyForm(defaultAccountId) {
  return {
    from_account_id: defaultAccountId ?? '',
    to_account_id: '',
    date: toLocalDateString(new Date()),
    amount: '',
    label: '',
    notes: '',
  };
}

export default function TransferFormModal({ open, onClose, onSubmit, accounts, defaultAccountId }) {
  const [form, setForm] = useState(emptyForm(defaultAccountId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open) {
      setForm(emptyForm(defaultAccountId ?? accounts?.[0]?.id));
      setError(null);
    }
  }, [open, defaultAccountId, accounts]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.from_account_id || !form.to_account_id || !form.date || form.amount === '') {
      setError('Compte source, compte destination, date et montant sont requis');
      return;
    }
    if (String(form.from_account_id) === String(form.to_account_id)) {
      setError('Les comptes source et destination doivent être différents');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        from_account_id: Number(form.from_account_id),
        to_account_id: Number(form.to_account_id),
        date: form.date,
        amount: Number(form.amount),
        label: form.label || undefined,
        notes: form.notes || null,
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Virement entre comptes" size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">Compte source</label>
          <select
            value={form.from_account_id}
            onChange={(e) => setForm({ ...form, from_account_id: e.target.value })}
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
          <label className="block text-sm font-medium mb-1.5">Compte destination</label>
          <select
            value={form.to_account_id}
            onChange={(e) => setForm({ ...form, to_account_id: e.target.value })}
            className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">Sélectionner...</option>
            {accounts
              ?.filter((a) => String(a.id) !== String(form.from_account_id))
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.bank_name} · {a.name}
                </option>
              ))}
          </select>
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
              min="0"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="100.00"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Libellé (optionnel)</label>
          <input
            type="text"
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="ex. Épargne du mois"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Notes (optionnel)</label>
          <input
            type="text"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <p className="text-xs text-slate-400">
          Ce virement sera exclu des revenus/dépenses dans les statistiques, mais mettra bien à jour le solde des deux
          comptes.
        </p>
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
