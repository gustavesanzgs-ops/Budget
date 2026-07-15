import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import Card from '../shared/Card';
import InfoTooltip from '../shared/InfoTooltip';
import { formatCurrency } from '../../utils/formatters';
import { getIcon } from '../../utils/iconMap';

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg px-3 py-2 text-sm border border-slate-100 dark:border-slate-700">
      <div className="font-medium">{d.name}</div>
      <div className="text-slate-500 dark:text-slate-400">{formatCurrency(d.total)}</div>
    </div>
  );
}

export default function CategoryPieChart({ data }) {
  const hasData = data && data.length > 0;
  const total = hasData ? data.reduce((s, d) => s + d.total, 0) : 0;

  return (
    <Card
      title="Répartition des dépenses"
      info={<InfoTooltip text="Répartition de tes dépenses du mois par catégorie. Clique sur une catégorie dans la légende pour l'identifier." />}
    >
      {!hasData ? (
        <p className="text-sm text-slate-400 py-10 text-center">Aucune dépense ce mois-ci.</p>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <div className="w-full h-52 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="total" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                  {data.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 w-full space-y-2 max-h-52 overflow-y-auto scrollbar-thin pr-1">
            {data.map((d) => {
              const Icon = getIcon(d.icon);
              const pct = total ? Math.round((d.total / total) * 100) : 0;
              return (
                <div key={d.id} className="flex items-center gap-2 text-sm">
                  <span
                    className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${d.color}20`, color: d.color }}
                  >
                    <Icon size={13} />
                  </span>
                  <span className="flex-1 truncate">{d.name}</span>
                  <span className="text-slate-400 text-xs">{pct}%</span>
                  <span className="font-medium tabular-nums w-20 text-right">{formatCurrency(d.total)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}
