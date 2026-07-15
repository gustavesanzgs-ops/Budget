import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Card from '../shared/Card';
import InfoTooltip from '../shared/InfoTooltip';
import ChartSkeleton from '../shared/ChartSkeleton';
import { formatCurrency, formatMonthLabel } from '../../utils/formatters';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg px-3 py-2 text-sm border border-slate-100 dark:border-slate-700 space-y-1">
      <div className="font-medium mb-1">{formatMonthLabel(label)}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.fill }} />
          <span className="text-slate-500 dark:text-slate-400">{p.name}</span>
          <span className="font-medium ml-auto">{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function MonthComparisonChart({ data }) {
  const last = data?.[data.length - 1];

  return (
    <Card
      title="Comparaison mensuelle"
      info={<InfoTooltip text="Revenus et dépenses de chaque mois, pour repérer les tendances." />}
      action={
        last?.evolutionPct !== null &&
        last?.evolutionPct !== undefined && (
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-full ${
              last.evolutionPct > 0
                ? 'bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-300'
                : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300'
            }`}
          >
            {last.evolutionPct > 0 ? '+' : ''}
            {last.evolutionPct}% vs mois dernier
          </span>
        )
      }
    >
      {!data ? (
        <ChartSkeleton />
      ) : (
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-slate-100 dark:stroke-slate-800" vertical={false} />
            <XAxis
              dataKey="month"
              tickFormatter={formatMonthLabel}
              tick={{ fontSize: 12, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={60} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="income" name="Revenus" fill="#22c55e" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" name="Dépenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      )}
    </Card>
  );
}
