import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Une erreur inattendue est survenue.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBF9F5] text-[#1C1917] flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-[#E6E0D6] bg-white p-8 rounded-lg">
            <p className="text-xs font-mono uppercase tracking-widest text-[#9A3412] mb-2">
              Incident technique
            </p>
            <h1 className="font-serif text-2xl font-semibold mb-3">
              Sidi Marouf Actualité a rencontré une erreur
            </h1>
            <p className="text-sm text-[#57534E] leading-relaxed mb-6">
              Le chargement des données éditoriales a été interrompu. Vous pouvez recharger la page pour rétablir la lecture.
            </p>
            <pre className="text-xs font-mono bg-[#F5F2EB] p-3 rounded border border-[#E6E0D6] overflow-x-auto text-[#44403C] mb-6">
              {this.state.errorMessage}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium bg-[#1C1917] text-[#FBF9F5] rounded-md hover:bg-[#292524] transition-colors"
            >
              Recharger le journal
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
