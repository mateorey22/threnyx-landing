import { cn } from "@/lib/utils";
import { AlertTriangle, RotateCcw } from "lucide-react";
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
          className="flex items-center justify-center min-h-screen p-8 bg-background text-foreground"
        >
          <div className="flex flex-col items-center w-full max-w-2xl p-8 text-center">
            <AlertTriangle
              size={48}
              aria-hidden="true"
              className="text-destructive mb-6 flex-shrink-0"
            />

            <h1 className="text-2xl font-semibold mb-3">
              Une erreur inattendue est survenue.
            </h1>

            <p className="text-sm opacity-80 mb-6 max-w-md">
              La page de présentation n’a pas pu s’afficher correctement. Vous
              pouvez recharger la page ou ouvrir directement l’application
              Threnyx.
            </p>

            {showStack && (
              <div className="p-4 w-full rounded bg-muted overflow-auto mb-6 text-left">
                <pre className="text-sm text-muted-foreground whitespace-break-spaces">
                  {this.state.error?.stack}
                </pre>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-lg",
                  "bg-primary text-primary-foreground",
                  "hover:opacity-90 cursor-pointer"
                )}
              >
                <RotateCcw size={16} aria-hidden="true" />
                Recharger la page
              </button>
              <a
                href="https://mateorey22.github.io/threnyx/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-lg border border-current/25 hover:opacity-90"
              >
                Ouvrir Threnyx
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
