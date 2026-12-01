import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Ocurrió un error inesperado.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('HoneyBot ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FDFBF7] text-[#2A1442] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border border-[#663399]/18 p-6 text-center space-y-4 shadow-sm">
            <h1 className="font-display text-2xl font-extrabold text-[#2A1442]">
              Oops! Algo salió mal
            </h1>
            <p className="text-sm text-[#594372]">
              No pudimos completar esta operación. Puedes volver a intentarlo recargando HoneyBot.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#663399] hover:bg-[#552882] text-white font-display font-bold text-sm"
            >
              Recargar HoneyBot
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
