import { useEffect, useState } from 'react';
import Modal from '../shared/Modal';
import { getIcon } from '../../utils/iconMap';

const ICON_OPTIONS = ['landmark', 'wallet', 'card', 'piggy-bank', 'shield'];

const EMPTY = { name: '', color: '#6366f1', icon: 'landmark' };

export default function BankFormModal({ open, onClose, onSubmit, initial }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open) {
      setForm(initial ? { name: initial.name, color: initial.color, icon: initial.icon } : EMPTY);
      setError(null);
    }
  }, [open, initial]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Le nom est requis');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Modifier la banque' : 'Nouvelle banque'} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">Nom</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="ex. BNP Paribas"
            autoFocus
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Couleur</label>
          <input
            type="color"
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="w-16 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent cursor-pointer"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Icône</label>
          <div className="flex gap-2">
            {ICON_OPTIONS.map((key) => {
              const Icon = getIcon(key);
              const active = form.icon === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setForm({ ...form, icon: key })}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center border transition-colors ${
                    active
                      ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon size={18} />
                </button>
              );
            })}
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
