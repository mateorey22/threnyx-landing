import { AlertTriangle, ArrowUpRight, RotateCcw } from "lucide-react";
import { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      const showStack = import.meta.env.DEV && Boolean(this.state.error?.stack);
      return (
        <div
          role="alert"
          className="flex items-center justify-center min-h-screen p-6 bg-[#f6f9fc] text-[#0e1a2b]"
        >
          <div className="flex flex-col items-center w-full max-w-xl p-8 rounded-2xl border border-[#dce4ef] bg-white text-center shadow-sm">
            <AlertTriangle
              size={40}
              aria-hidden="true"
              className="text-[#1e54e6] mb-5 flex-shrink-0"
            />

            <h1 className="text-2xl font-semibold mb-2">
              Une erreur inattendue est survenue.
            </h1>

            <p className="text-sm text-[#465870] mb-6 max-w-md leading-relaxed">
              La page de présentation n’a pas pu s’afficher correctement. Vous
              pouvez recharger la page ou ouvrir directement l’application
              Threnyx.
            </p>

            {showStack && (
              <div className="p-4 w-full rounded-xl bg-[#edf2f8] overflow-auto mb-6 text-left">
                <pre className="text-xs text-[#465870] whitespace-break-spaces">
                  {this.state.error?.stack}
                </pre>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="btn-cobalt"
              >
                <RotateCcw size={15} aria-hidden="true" />
                Recharger la page
              </button>
              <a
                href="https://mateorey22.github.io/threnyx/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                Ouvrir Threnyx
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
