/**
 * Hotel PMS staff sign-in. A minimalist centered card with Email, Password,
 * and a Sign In button. On submit, calls authApi.login, stores the mock JWT
 * in localStorage, and navigates to /dashboard. Uses the monochrome design
 * system with an emerald accent on the submit button.
 */

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { Hotel, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

export function LoginPage() {
  const {
    isAuthenticated,
    isInitializing,
    isLoggingIn,
    loginErrorMessage,
    login,
  } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);

  const emailEmpty = email.trim().length === 0;
  const passwordEmpty = password.length === 0;
  const showEmailError = touched && emailEmpty;
  const showPasswordError = touched && passwordEmpty;
  const canSubmit = !emailEmpty && !passwordEmpty && !isLoggingIn;

  if (isAuthenticated && !isInitializing) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched(true);
    if (emailEmpty || passwordEmpty) return;
    const ok = await login(email.trim(), password);
    if (ok) {
      navigate("/dashboard", { replace: true });
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      {/* Decorative emerald sheen — soft radial glow above the wordmark */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, oklch(0.7 0.15 155 / 0.4) 0%, transparent 70%)",
        }}
      />

      {/* Theme toggle — circular outlined icon button, top-right */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm"
        >
          {/* Wordmark */}
          <div className="flex flex-col items-center text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-card">
              <Hotel className="h-7 w-7 text-foreground" />
            </span>
            <h1 className="mt-6 font-display text-3xl font-semibold tracking-[0.28em] text-foreground">
              HOTEL PMS
            </h1>
            <p className="mt-2 eyebrow text-accent/80">Staff Portal</p>
          </div>

          {/* Welcome card */}
          <div className="mt-10 rounded-xl border border-border bg-card p-8 shadow-elevated">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Welcome back
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Sign in with your staff credentials to access the front office
              dashboard and operations.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label
                  htmlFor="email"
                  className="text-xs uppercase tracking-[0.18em]"
                >
                  Email
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoggingIn}
                  aria-invalid={showEmailError}
                  aria-describedby={showEmailError ? "email-error" : undefined}
                  data-ocid="login.input.email"
                />
                {showEmailError && (
                  <p
                    id="email-error"
                    role="alert"
                    className="text-xs text-destructive"
                    data-ocid="login.field_error.email"
                  >
                    Email is required.
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="password"
                  className="text-xs uppercase tracking-[0.18em]"
                >
                  Password
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoggingIn}
                  aria-invalid={showPasswordError}
                  aria-describedby={
                    showPasswordError ? "password-error" : undefined
                  }
                  data-ocid="login.input.password"
                />
                {showPasswordError && (
                  <p
                    id="password-error"
                    role="alert"
                    className="text-xs text-destructive"
                    data-ocid="login.field_error.password"
                  >
                    Password is required.
                  </p>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full bg-success text-success-foreground hover:bg-success/90"
                disabled={!canSubmit}
                data-ocid="login.submit_button"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>

            {loginErrorMessage && (
              <p
                role="alert"
                className="mt-4 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-center text-xs text-destructive"
                data-ocid="login.error_state"
              >
                {loginErrorMessage}
              </p>
            )}

            <p className="mt-5 text-center font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground/70">
              Secure · Staff credentials
            </p>
          </div>

          <p className="mt-8 text-center text-xs text-muted-foreground/60">
            © {new Date().getFullYear()} · Built with love
          </p>
        </motion.div>
      </div>
    </main>
  );
}
