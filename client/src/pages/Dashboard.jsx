import { useFetch } from '../hooks/useFetch';
import { api } from '../api/client';
import BalanceOverview from '../components/dashboard/BalanceOverview';
import CategoryPieChart from '../components/dashboard/CategoryPieChart';
import BalanceTrendChart from '../components/dashboard/BalanceTrendChart';
import MonthComparisonChart from '../components/dashboard/MonthComparisonChart';
import TopExpenses from '../components/dashboard/TopExpenses';
import InsightsPanel from '../components/dashboard/InsightsPanel';
import OnboardingCard from '../components/dashboard/OnboardingCard';

export default function Dashboard() {
  const { data: banks, loading: banksLoading } = useFetch(() => api.banks.list(), []);
  const { data: summary } = useFetch(() => api.dashboard.summary(), []);
  const { data: breakdown } = useFetch(() => api.dashboard.categoryBreakdown(), []);
  const { data: trend } = useFetch(() => api.dashboard.balanceTrend(6), []);
  const { data: comparison } = useFetch(() => api.dashboard.monthComparison(6), []);
  const { data: topExpenses } = useFetch(() => api.dashboard.topExpenses(undefined, 5), []);
  const { data: insightsData } = useFetch(() => api.insights.get(), []);

  if (!banksLoading && banks?.length === 0) {
    return <OnboardingCard />;
  }

  return (
    <div className="space-y-6">
      <BalanceOverview summary={summary} />

      <CategoryPieChart data={breakdown} />
      <TopExpenses data={topExpenses} />
      <BalanceTrendChart data={trend} />
      <MonthComparisonChart data={comparison} />

      <InsightsPanel insights={insightsData?.insights} resteAVivre={insightsData?.resteAVivre} />
    </div>
  );
}
