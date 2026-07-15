import { Component } from 'react';
import { AlertOctagon } from 'lucide-react';

export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('Render error:', error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-svh flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
          <div className="max-w-md text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-900/30 text-rose-500 flex items-center justify-center mx-auto">
              <AlertOctagon size={22} />
            </div>
            <h1 className="text-lg font-semibold">Une erreur est survenue</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{this.state.error.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-2 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700"
            >
              Recharger la page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
