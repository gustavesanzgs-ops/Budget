import { Link } from 'react-router-dom';
import { PiggyBank, Landmark, ArrowLeftRight, Repeat, Target } from 'lucide-react';
import Card from '../shared/Card';

const STEPS = [
  { icon: Landmark, label: 'Ajoute tes banques et comptes', to: '/comptes' },
  { icon: ArrowLeftRight, label: 'Importe ou saisis tes transactions', to: '/transactions' },
  { icon: Repeat, label: 'Suis tes abonnements récurrents', to: '/abonnements' },
  { icon: Target, label: 'Fixe-toi des objectifs d’épargne', to: '/objectifs' },
];

export default function OnboardingCard() {
  return (
    <Card className="text-center py-10 px-6">
      <div className="w-14 h-14 rounded-2xl bg-brand-500 text-white flex items-center justify-center mx-auto mb-4">
        <PiggyBank size={26} />
      </div>
      <h2 className="text-lg font-bold mb-1.5">Bienvenue dans ton suivi de budget</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-6">
        Commence par ajouter une banque et un compte pour débloquer le tableau de bord, les graphiques et les
        suggestions d'optimisation.
      </p>
      <div className="grid grid-cols-1 gap-3 max-w-lg mx-auto text-left mb-6">
        {STEPS.map(({ icon: Icon, label, to }, i) => (
          <Link
            key={to}
            to={to}
            className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-300 dark:hover:border-brand-700 hover:bg-brand-50/50 dark:hover:bg-brand-900/20 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0 text-xs font-bold">
              {i + 1}
            </div>
            <span className="text-sm font-medium">{label}</span>
            <Icon size={16} className="ml-auto text-slate-300 dark:text-slate-600 shrink-0" />
          </Link>
        ))}
      </div>
      <Link
        to="/comptes"
        className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-5 py-2.5 transition-colors"
      >
        Ajouter ma première banque
      </Link>
    </Card>
  );
}
