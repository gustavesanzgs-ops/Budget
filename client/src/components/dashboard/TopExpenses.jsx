import Card from '../shared/Card';
import InfoTooltip from '../shared/InfoTooltip';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function TopExpenses({ data }) {
  return (
    <Card
      title="Top 5 des dépenses"
      info={<InfoTooltip text="Les 5 transactions les plus importantes du mois en cours." />}
    >
      {!data?.length ? (
        <p className="text-sm text-slate-400 py-6 text-center">Aucune dépense ce mois-ci.</p>
      ) : (
        <ul className="space-y-3">
          {data.map((t, i) => (
            <li key={t.id} className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold flex items-center justify-center text-slate-500 shrink-0">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium truncate">{t.label}</div>
                <div className="text-xs text-slate-400">
                  {formatDate(t.date)} · {t.category_name || 'Non catégorisé'}
                </div>
              </div>
              <span className="text-sm font-semibold text-rose-600 dark:text-rose-400 tabular-nums shrink-0">
                {formatCurrency(t.amount)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
