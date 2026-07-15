import { Wallet, TrendingUp, TrendingDown, PiggyBank } from 'lucide-react';
import Card from '../shared/Card';
import InfoTooltip from '../shared/InfoTooltip';
import { formatCurrency } from '../../utils/formatters';

function StatCard({ icon: Icon, label, value, tone, info }) {
  const tones = {
    neutral: 'bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300',
    positive: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300',
    negative: 'bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-300',
  };
  return (
    <Card className="flex items-center gap-3 p-3.5">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${tones[tone]}`}>
        <Icon size={17} />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {label}
          {info && <InfoTooltip text={info} />}
        </div>
        <div className="text-base font-bold tabular-nums truncate">{formatCurrency(value)}</div>
      </div>
    </Card>
  );
}

export default function BalanceOverview({ summary }) {
  if (!summary) return null;
  return (
    <div className="grid grid-cols-2 gap-3">
      <StatCard
        icon={Wallet}
        label="Solde total"
        value={summary.totalBalance}
        tone="neutral"
        info="Somme des soldes de tous tes comptes, toutes banques confondues."
      />
      <StatCard
        icon={TrendingUp}
        label="Revenus du mois"
        value={summary.income}
        tone="positive"
        info="Total des montants positifs (salaires, remboursements...) reçus ce mois-ci."
      />
      <StatCard
        icon={TrendingDown}
        label="Dépenses du mois"
        value={summary.expense}
        tone="negative"
        info="Total des dépenses effectuées ce mois-ci, toutes catégories confondues."
      />
      <StatCard
        icon={PiggyBank}
        label="Solde net du mois"
        value={summary.net}
        tone={summary.net >= 0 ? 'positive' : 'negative'}
        info="Revenus moins dépenses du mois. Un solde positif signifie que tu épargnes."
      />
    </div>
  );
}
