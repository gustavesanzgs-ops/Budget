import { useState } from 'react';
import { Plus, Landmark } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { api } from '../api/client';
import BankCard from '../components/accounts/BankCard';
import BankFormModal from '../components/accounts/BankFormModal';
import AccountFormModal from '../components/accounts/AccountFormModal';
import ConfirmDialog from '../components/shared/ConfirmDialog';
import InfoTooltip from '../components/shared/InfoTooltip';
import { formatCurrency } from '../utils/formatters';

export default function Accounts() {
  const { data: banks, loading: banksLoading, reload: reloadBanks } = useFetch(() => api.banks.list(), []);
  const { data: accounts, reload: reloadAccounts } = useFetch(() => api.accounts.list(), []);

  const [bankModal, setBankModal] = useState({ open: false, bank: null });
  const [accountModal, setAccountModal] = useState({ open: false, account: null, bankId: null });
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'bank'|'account', id, name }

  function reloadAll() {
    reloadBanks();
    reloadAccounts();
  }

  async function handleSubmitBank(form) {
    if (bankModal.bank) {
      await api.banks.update(bankModal.bank.id, form);
    } else {
      await api.banks.create(form);
    }
    reloadAll();
  }

  async function handleSubmitAccount(form) {
    if (accountModal.account) {
      await api.accounts.update(accountModal.account.id, form);
    } else {
      await api.accounts.create(form);
    }
    reloadAll();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'bank') {
      await api.banks.remove(deleteTarget.id);
    } else {
      await api.accounts.remove(deleteTarget.id);
    }
    reloadAll();
  }

  const totalBalance = banks?.reduce((sum, b) => sum + b.balance, 0) ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
          Solde total
          <InfoTooltip text="Somme des soldes de toutes tes banques et comptes." />
          <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums ml-1">
            {formatCurrency(totalBalance)}
          </span>
        </div>
        <button
          onClick={() => setBankModal({ open: true, bank: null })}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2.5 transition-colors"
        >
          <Plus size={16} />
          Ajouter une banque
        </button>
      </div>

      {!banksLoading && banks?.length === 0 && (
        <div className="flex flex-col items-center justify-center text-center py-16 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
          <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-300 flex items-center justify-center mb-3">
            <Landmark size={22} />
          </div>
          <h3 className="font-semibold mb-1">Aucune banque pour l'instant</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 max-w-sm">
            Ajoute ta première banque pour commencer à suivre tes comptes et tes transactions.
          </p>
          <button
            onClick={() => setBankModal({ open: true, bank: null })}
            className="flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2.5 transition-colors"
          >
            <Plus size={16} />
            Ajouter une banque
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {banks?.map((bank) => (
          <BankCard
            key={bank.id}
            bank={bank}
            accounts={(accounts || []).filter((a) => a.bank_id === bank.id)}
            onEditBank={(b) => setBankModal({ open: true, bank: b })}
            onDeleteBank={(b) => setDeleteTarget({ type: 'bank', id: b.id, name: b.name })}
            onAddAccount={(bankId) => setAccountModal({ open: true, account: null, bankId })}
            onEditAccount={(a) => setAccountModal({ open: true, account: a, bankId: a.bank_id })}
            onDeleteAccount={(a) => setDeleteTarget({ type: 'account', id: a.id, name: a.name })}
          />
        ))}
      </div>

      <BankFormModal
        open={bankModal.open}
        onClose={() => setBankModal({ open: false, bank: null })}
        onSubmit={handleSubmitBank}
        initial={bankModal.bank}
      />

      <AccountFormModal
        open={accountModal.open}
        onClose={() => setAccountModal({ open: false, account: null, bankId: null })}
        onSubmit={handleSubmitAccount}
        initial={accountModal.account}
        banks={banks}
        defaultBankId={accountModal.bankId}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={deleteTarget?.type === 'bank' ? 'Supprimer la banque' : 'Supprimer le compte'}
        message={
          deleteTarget?.type === 'bank'
            ? `Supprimer "${deleteTarget?.name}" supprimera aussi tous ses comptes et toutes les transactions associées. Cette action est irréversible.`
            : `Supprimer "${deleteTarget?.name}" supprimera aussi toutes les transactions associées à ce compte. Cette action est irréversible.`
        }
        confirmLabel="Supprimer"
      />
    </div>
  );
}
