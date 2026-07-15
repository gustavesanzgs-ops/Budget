import { useEffect, useState } from 'react';
import Modal from '../shared/Modal';

const COLOR_OPTIONS = ['#22c55e', '#6366f1', '#f59e0b', '#ec4899', '#0ea5e9', '#f43f5e'];

function emptyForm() {
  return { name: '', target_amount: '', current_amount: '0', target_date: '', account_id: '', color: COLOR_OPTIONS[0] };
}

export default function GoalFormModal({ open, onClose, onSubmit, initial, accounts }) {
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open) {
      setForm(
        initial
          ? {
              name: initial.name,
              target_amount: String(initial.target_amount),
              current_amount: String(initial.current_amount),
              target_date: initial.target_date ?? '',
              account_id: initial.account_id ?? '',
              color: initial.color,
            }
          : emptyForm()
      );
      setError(null);
    }
  }, [open, initial]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.target_amount) {
      setError('Nom et montant cible sont requis');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        name: form.name,
        target_amount: Number(form.target_amount),
        current_amount: Number(form.current_amount) || 0,
        target_date: form.target_date || null,
        account_id: form.account_id === '' ? null : Number(form.account_id),
        color: form.color,
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? "Modifier l'objectif" : 'Nouvel objectif'} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">Nom</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="ex. Vacances été 2027"
            autoFocus
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Montant cible</label>
            <input
              type="number"
              step="0.01"
              value={form.target_amount}
              onChange={(e) => setForm({ ...form, target_amount: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="2000"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Montant déjà épargné</label>
            <input
              type="number"
              step="0.01"
              value={form.current_amount}
              onChange={(e) => setForm({ ...form, current_amount: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Date cible (optionnel)</label>
            <input
              type="date"
              value={form.target_date}
              onChange={(e) => setForm({ ...form, target_date: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Compte lié (optionnel)</label>
            <select
              value={form.account_id}
              onChange={(e) => setForm({ ...form, account_id: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Aucun</option>
              {accounts?.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.bank_name} · {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Couleur</label>
          <div className="flex gap-2">
            {COLOR_OPTIONS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setForm({ ...form, color: c })}
                className={`w-8 h-8 rounded-full border-2 transition-transform ${
                  form.color === c ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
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
