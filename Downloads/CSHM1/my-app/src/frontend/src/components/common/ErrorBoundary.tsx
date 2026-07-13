import { Button } from "@/components/ui/button";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Optional fallback renderer. */
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

/**
 * Catches render errors in the subtree and shows a styled recovery card.
 * The default fallback uses semantic tokens (no glass/hud classes) so it
 * renders correctly in both light and dark modes.
 */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // eslint-disable-next-line no-console
    console.error("ErrorBoundary caught:", error, info);
  }

  reset = (): void => {
    this.setState({ hasError: false, error: undefined });
  };

  render(): ReactNode {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.reset);
      }
      return <DefaultFallback error={this.state.error} reset={this.reset} />;
    }
    return this.props.children;
  }
}

function DefaultFallback({
  error,
  reset,
}: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="w-full max-w-md rounded-lg border border-destructive/40 bg-card p-8 text-center shadow-elevated">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-destructive/40 bg-destructive/10 text-destructive">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h2 className="font-display text-lg font-semibold text-foreground">
          Something went wrong
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          An unexpected error occurred while rendering this view. You can retry
          or reload the interface.
        </p>
        <pre className="mt-4 max-h-32 overflow-auto rounded-md bg-muted p-3 text-left font-mono text-xs text-destructive/90">
          {error.message}
        </pre>
        <div className="mt-6 flex justify-center gap-3">
          <Button
            variant="outline"
            onClick={reset}
            data-ocid="error.retry_button"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Retry
          </Button>
          <Button
            variant="outline"
            onClick={() => window.location.reload()}
            data-ocid="error.reload_button"
          >
            Reload interface
          </Button>
        </div>
      </div>
    </div>
  );
}
