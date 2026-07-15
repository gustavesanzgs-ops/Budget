export default function ChartSkeleton({ height = 'h-64' }) {
  return <div className={`${height} rounded-xl bg-slate-100 dark:bg-slate-800/60 animate-pulse`} />;
}
