/**
 * Hotel PMS — root app component.
 *
 * React Router (BrowserRouter) + QueryClientProvider + AuthProvider. Routes:
 *   /login          — LoginPage (no shell)
 *   /               — redirect to /dashboard
 *   /dashboard      — protected (HotelLayout shell)
 *   /check-in       — protected (HotelLayout shell)
 *   /pos            — protected (HotelLayout shell)
 *   /checkout       — protected (HotelLayout shell)
 *   /settings       — protected (HotelLayout shell)
 *   *               — redirect to /dashboard
 *
 * RequireAuth guards the protected layout: redirects to /login if no JWT token
 * in localStorage.
 */

import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { HotelLayout } from "@/components/layout/HudLayout";
import { Button } from "@/components/ui/button";
import { AuthProvider, useAuth } from "@/lib/auth";
import { CheckInPage } from "@/pages/CheckInPage";
import { CheckoutPage } from "@/pages/CheckoutPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { LoginPage } from "@/pages/LoginPage";
import { PosPage } from "@/pages/PosPage";
import { ReportsPage } from "@/pages/ReportsPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { getToken } from "@/services/api";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AlertTriangle } from "lucide-react";
import {
  Navigate,
  Route,
  BrowserRouter as Router,
  Routes,
} from "react-router-dom";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
  },
});

/**
 * Route guard. Redirects to /login when no JWT token is present in
 * localStorage. Renders a brief loading state while auth initializes.
 */
function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isInitializing } = useAuth();
  const token = getToken();

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-3 text-muted-foreground">
          <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
          <span className="font-mono text-xs uppercase tracking-[0.2em]">
            Preparing your desk
          </span>
        </div>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

/** Centered error fallback for any uncaught render error. */
function OuterFallback({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-md rounded-lg border border-destructive/40 bg-card p-8 text-center shadow-elevated">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-destructive/40 bg-destructive/10 text-destructive">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h2 className="font-display text-lg font-semibold text-foreground">
          Something went wrong
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          A core subsystem failed to initialize. You can retry or reload the
          interface.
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

export default function App() {
  return (
    <ErrorBoundary
      fallback={(error, reset) => <OuterFallback error={error} reset={reset} />}
    >
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Router>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                element={
                  <RequireAuth>
                    <HotelLayout />
                  </RequireAuth>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/check-in" element={<CheckInPage />} />
                <Route path="/pos" element={<PosPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
