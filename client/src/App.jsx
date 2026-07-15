import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/layout/Header';
import BottomNav from './components/layout/BottomNav';
import Dashboard from './pages/Dashboard';
import Accounts from './pages/Accounts';
import Transactions from './pages/Transactions';
import Subscriptions from './pages/Subscriptions';
import Goals from './pages/Goals';

const PAGE_META = {
  '/': { title: 'Dashboard', subtitle: "Vue d'ensemble de tes finances" },
  '/comptes': { title: 'Comptes', subtitle: 'Tes banques et comptes' },
  '/transactions': { title: 'Transactions', subtitle: 'Historique et catégorisation' },
  '/abonnements': { title: 'Abonnements', subtitle: 'Charges récurrentes et abonnements' },
  '/objectifs': { title: "Objectifs d'épargne", subtitle: 'Suivi de progression' },
};

export default function App() {
  const location = useLocation();
  const meta = PAGE_META[location.pathname] || { title: 'Budget' };

  return (
    <div className="min-h-svh max-w-md mx-auto bg-slate-50 dark:bg-slate-950 relative">
      <Header title={meta.title} subtitle={meta.subtitle} />
      <main className="px-4 py-6 pb-24">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/comptes" element={<Accounts />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/abonnements" element={<Subscriptions />} />
          <Route path="/objectifs" element={<Goals />} />
        </Routes>
      </main>
      <BottomNav />
    </div>
  );
}
