import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function Header({ title, subtitle }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 px-4 py-4 bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur border-b border-slate-200/60 dark:border-slate-800/60 pt-[calc(env(safe-area-inset-top)+1rem)]">
      <div>
        <h1 className="text-xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
      </div>
      <button
        onClick={toggleTheme}
        className="p-2 rounded-full border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-brand-600 hover:border-brand-200 dark:hover:border-brand-800 transition-colors shrink-0"
        aria-label="Basculer le thème"
      >
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>
    </header>
  );
}
