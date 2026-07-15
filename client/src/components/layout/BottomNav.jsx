import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Landmark, ArrowLeftRight, Repeat, Target } from 'lucide-react';

const links = [
  { to: '/', label: 'Accueil', icon: LayoutDashboard, end: true },
  { to: '/comptes', label: 'Comptes', icon: Landmark },
  { to: '/transactions', label: 'Mouvements', icon: ArrowLeftRight },
  { to: '/abonnements', label: 'Abonnements', icon: Repeat },
  { to: '/objectifs', label: 'Objectifs', icon: Target },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-stretch justify-between px-1">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors ${
                isActive
                  ? 'text-brand-600 dark:text-brand-400'
                  : 'text-slate-400 dark:text-slate-500'
              }`
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
