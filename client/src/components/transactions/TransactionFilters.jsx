import { Search } from 'lucide-react';

export default function TransactionFilters({ filters, onChange, accounts, categories }) {
  function set(field, value) {
    onChange({ ...filters, [field]: value });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative flex-1 min-w-[200px]">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => set('search', e.target.value)}
          placeholder="Rechercher un libellé..."
          className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>
      <select
        value={filters.account_id}
        onChange={(e) => set('account_id', e.target.value)}
        className="h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
      >
        <option value="">Tous les comptes</option>
        {accounts?.map((a) => (
          <option key={a.id} value={a.id}>
            {a.bank_name} · {a.name}
          </option>
        ))}
      </select>
      <select
        value={filters.category_id}
        onChange={(e) => set('category_id', e.target.value)}
        className="h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
      >
        <option value="">Toutes les catégories</option>
        {categories?.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <input
        type="date"
        value={filters.from}
        onChange={(e) => set('from', e.target.value)}
        className="h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
      />
      <input
        type="date"
        value={filters.to}
        onChange={(e) => set('to', e.target.value)}
        className="h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
      />
      <label className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">
        <input
          type="checkbox"
          checked={filters.uncategorized}
          onChange={(e) => set('uncategorized', e.target.checked)}
          className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
        />
        Non catégorisées
      </label>
    </div>
  );
}
