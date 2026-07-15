import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Card from '../shared/Card';
import InfoTooltip from '../shared/InfoTooltip';
import ChartSkeleton from '../shared/ChartSkeleton';
import { formatCurrency, formatMonthLabel } from '../../utils/formatters';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg px-3 py-2 text-sm border border-slate-100 dark:border-slate-700">
      <div className="font-medium">{formatMonthLabel(label)}</div>
      <div className="text-brand-600 dark:text-brand-400">{formatCurrency(payload[0].value)}</div>
    </div>
  );
}

export default function BalanceTrendChart({ data }) {
  return (
    <Card
      title="Évolution du solde"
      info={<InfoTooltip text="Solde total de tous tes comptes à la fin de chaque mois, sur les 6 derniers mois." />}
    >
      {!data ? (
        <ChartSkeleton />
      ) : (
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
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
            <Area type="monotone" dataKey="balance" stroke="#6366f1" strokeWidth={2.5} fill="url(#balanceGradient)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      )}
    </Card>
  );
}
