import { useMemo, useState } from 'react';
import { Plus, Upload, Sparkles, Receipt, ArrowLeftRight } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { api } from '../api/client';
import Card from '../components/shared/Card';
import ConfirmDialog from '../components/shared/ConfirmDialog';
import TransactionFilters from '../components/transactions/TransactionFilters';
import TransactionRow from '../components/transactions/TransactionRow';
import TransactionFormModal from '../components/transactions/TransactionFormModal';
import TransferFormModal from '../components/transactions/TransferFormModal';
import ImportModal from '../components/transactions/ImportModal';

const DEFAULT_FILTERS = { search: '', account_id: '', category_id: '', from: '', to: '', uncategorized: false };

export default function Transactions() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const { data: accounts } = useFetch(() => api.accounts.list(), []);
  const { data: categories } = useFetch(() => api.categories.list(), []);

  const queryParams = useMemo(
    () => ({
      search: filters.search || undefined,
      account_id: filters.account_id || undefined,
      category_id: filters.category_id || undefined,
      from: filters.from || undefined,
      to: filters.to || undefined,
      uncategorized: filters.uncategorized ? 'true' : undefined,
      limit: 500,
    }),
    [filters]
  );

  const {
    data: transactions,
    loading,
    reload: reloadTransactions,
  } = useFetch(() => api.transactions.list(queryParams), [JSON.stringify(queryParams)]);

  const [formModal, setFormModal] = useState({ open: false, transaction: null });
  const [transferOpen, setTransferOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [categorizing, setCategorizing] = useState(false);
  const [categorizeResult, setCategorizeResult] = useState(null);

  async function handleSubmitTransaction(form) {
    if (formModal.transaction) {
      await api.transactions.update(formModal.transaction.id, form);
    } else {
      await api.transactions.create(form);
    }
    reloadTransactions();
  }

  async function handleDelete() {
    await api.transactions.remove(deleteTarget.id);
    reloadTransactions();
  }

  async function handleTransfer(form) {
    await api.transactions.transfer(form);
    reloadTransactions();
  }

  async function handleCategorize() {
    setCategorizing(true);
    setCategorizeResult(null);
    try {
      const res = await api.transactions.categorize();
      setCategorizeResult(res);
      reloadTransactions();
    } finally {
      setCategorizing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TransactionFilters filters={filters} onChange={setFilters} accounts={accounts} categories={categories} />
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleCategorize}
            disabled={categorizing}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium px-3 py-2.5 text-slate-600 dark:text-slate-300 hover:border-brand-300 hover:text-brand-600 dark:hover:border-brand-700 dark:hover:text-brand-300 transition-colors disabled:opacity-50"
          >
            <Sparkles size={15} />
            {categorizing ? 'Analyse...' : 'Auto'}
          </button>
          <button
            onClick={() => setTransferOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium px-3 py-2.5 text-slate-600 dark:text-slate-300 hover:border-brand-300 hover:text-brand-600 dark:hover:border-brand-700 dark:hover:text-brand-300 transition-colors"
          >
            <ArrowLeftRight size={15} />
            Virement
          </button>
          <button
            onClick={() => setImportOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium px-3 py-2.5 text-slate-600 dark:text-slate-300 hover:border-brand-300 hover:text-brand-600 dark:hover:border-brand-700 dark:hover:text-brand-300 transition-colors"
          >
            <Upload size={15} />
            CSV
          </button>
          <button
            onClick={() => setFormModal({ open: true, transaction: null })}
            className="flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2.5 transition-colors"
          >
            <Plus size={16} />
            Ajouter
          </button>
        </div>
      </div>

      {categorizeResult && (
        <div className="text-sm rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-4 py-3">
          {categorizeResult.categorized} transaction(s) catégorisée(s) automatiquement
          {categorizeResult.recurringFlagged ? ` · ${categorizeResult.recurringFlagged} transaction(s) récurrente(s) détectée(s)` : ''}.
        </div>
      )}

      <Card className="p-2">
        {!loading && transactions?.length === 0 && (
          <div className="flex flex-col items-center justify-center text-center py-16">
            <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-300 flex items-center justify-center mb-3">
              <Receipt size={22} />
            </div>
            <h3 className="font-semibold mb-1">Aucune transaction</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
              Ajoute une transaction manuellement ou importe un relevé CSV pour commencer.
            </p>
          </div>
        )}
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {transactions?.map((t) => (
            <TransactionRow
              key={t.id}
              transaction={t}
              onEdit={(tx) => setFormModal({ open: true, transaction: tx })}
              onDelete={(tx) => setDeleteTarget(tx)}
            />
          ))}
        </div>
      </Card>

      <TransactionFormModal
        open={formModal.open}
        onClose={() => setFormModal({ open: false, transaction: null })}
        onSubmit={handleSubmitTransaction}
        initial={formModal.transaction}
        accounts={accounts}
        categories={categories}
      />

      <TransferFormModal
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        onSubmit={handleTransfer}
        accounts={accounts}
      />

      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={reloadTransactions}
        accounts={accounts}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Supprimer la transaction"
        message={`Supprimer "${deleteTarget?.label}" ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
      />
    </div>
  );
}
