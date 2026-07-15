import { AlertTriangle, Info, Copy, Sparkles } from 'lucide-react';
import Card from '../shared/Card';
import InfoTooltip from '../shared/InfoTooltip';
import { formatCurrency } from '../../utils/formatters';

const ICONS = {
  anomaly: AlertTriangle,
  stale_subscription: Info,
  duplicate_subscription: Copy,
};

const TONES = {
  high: 'bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-300 border-rose-100 dark:border-rose-900/40',
  medium:
    'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300 border-amber-100 dark:border-amber-900/40',
  low: 'bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400 border-slate-100 dark:border-slate-800',
};

export default function InsightsPanel({ insights, resteAVivre }) {
  return (
    <div className="grid grid-cols-1 gap-6">
      <Card
        title={
          <>
            <Sparkles size={15} className="text-brand-500" /> Suggestions d'optimisation
          </>
        }
      >
        {!insights?.length ? (
          <p className="text-sm text-slate-400 py-6 text-center">
            Rien à signaler ce mois-ci, continue comme ça !
          </p>
        ) : (
          <ul className="space-y-2.5">
            {insights.map((insight, i) => {
              const Icon = ICONS[insight.type] || Info;
              return (
                <li
                  key={i}
                  className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-sm ${TONES[insight.severity] || TONES.low}`}
                >
                  <Icon size={16} className="shrink-0 mt-0.5" />
                  <span>{insight.message}</span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card
        title="Reste à vivre"
        info={
          <InfoTooltip text="Ce qu'il te reste ce mois-ci après tes revenus, tes abonnements et tes dépenses essentielles (logement, santé, assurance)." />
        }
      >
        {resteAVivre && (
          <div className="space-y-3">
            <div className="text-3xl font-bold tabular-nums text-brand-600 dark:text-brand-400">
              {formatCurrency(resteAVivre.remaining)}
            </div>
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Revenus</dt>
                <dd className="font-medium tabular-nums">{formatCurrency(resteAVivre.income)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Abonnements fixes</dt>
                <dd className="font-medium tabular-nums text-rose-500">
                  -{formatCurrency(resteAVivre.fixedSubscriptions)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Dépenses essentielles</dt>
                <dd className="font-medium tabular-nums text-rose-500">
                  -{formatCurrency(resteAVivre.essentialExpenses)}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Card>
    </div>
  );
}
