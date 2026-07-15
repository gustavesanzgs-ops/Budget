import { useEffect, useState } from 'react';
import Modal from '../shared/Modal';

export const ACCOUNT_TYPES = [
  { value: 'checking', label: 'Compte courant' },
  { value: 'savings', label: 'Épargne' },
  { value: 'livret', label: 'Livret' },
  { value: 'card', label: 'Carte' },
];

function emptyForm(defaultBankId) {
  return { bank_id: defaultBankId ?? '', name: '', type: 'checking', initial_balance: '0' };
}

export default function AccountFormModal({ open, onClose, onSubmit, initial, banks, defaultBankId }) {
  const [form, setForm] = useState(emptyForm(defaultBankId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open) {
      setForm(
        initial
          ? {
              bank_id: initial.bank_id,
              name: initial.name,
              type: initial.type,
              initial_balance: String(initial.initial_balance),
            }
          : emptyForm(defaultBankId ?? banks?.[0]?.id)
      );
      setError(null);
    }
  }, [open, initial, defaultBankId, banks]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Le nom est requis');
      return;
    }
    if (!form.bank_id) {
      setError('Sélectionne une banque');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        bank_id: Number(form.bank_id),
        name: form.name,
        type: form.type,
        initial_balance: Number(form.initial_balance) || 0,
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Modifier le compte' : 'Nouveau compte'} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">Banque</label>
          <select
            value={form.bank_id}
            onChange={(e) => setForm({ ...form, bank_id: e.target.value })}
            className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {banks?.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Nom du compte</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="ex. Compte courant"
            autoFocus
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {ACCOUNT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Solde initial</label>
            <input
              type="number"
              step="0.01"
              value={form.initial_balance}
              onChange={(e) => setForm({ ...form, initial_balance: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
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
