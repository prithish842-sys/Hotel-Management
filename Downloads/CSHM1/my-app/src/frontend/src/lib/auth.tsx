/**
 * JWT-based auth for the Hotel PMS frontend.
 *
 * AuthProvider reads the token + user from localStorage on mount, provides
 * login(email, password) which calls authApi.login and stores the token, and
 * logout() which clears the token. Exposes the current AuthUser to the rest
 * of the app via useAuth(). No Internet Identity or canister actor references.
 */

import {
  authApi,
  clearToken,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
} from "@/services/api";
import { useAuthStore } from "@/store/auth-store";
import type { AuthUser } from "@/types/domain";
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export interface AuthState {
  /** True when a user is signed in. */
  isAuthenticated: boolean;
  /** The signed-in user, or null while loading / signed out. */
  user: AuthUser | null;
  /** True the first time we are still restoring a persisted session. */
  isInitializing: boolean;
  /** True while a login request is in flight. */
  isLoggingIn: boolean;
  /** Human-readable message for the most recent login failure, or null. */
  loginErrorMessage: string | null;
  /** Sign in with email + password. Resolves true on success. */
  login: (email: string, password: string) => Promise<boolean>;
  /** Clear the session and sign the user out. */
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

/**
 * Auth provider for the Hotel PMS. Restores any persisted JWT session on
 * mount so the app can boot into an authenticated state without a round-trip.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const setUser = useAuthStore((s) => s.setUser);
  const clearUser = useAuthStore((s) => s.clearUser);

  const [user, setUserState] = useState<AuthUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Restore any persisted session on mount. setUser is a stable zustand
  // setter, so listing it is safe and satisfies the exhaustive-deps rule.
  useEffect(() => {
    const token = getToken();
    const stored = getStoredUser();
    if (token && stored) {
      setUserState(stored);
      setUser(stored);
    }
    setIsInitializing(false);
  }, [setUser]);

  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setLoginError(null);
      setIsLoggingIn(true);
      try {
        const { token, user: resolved } = await authApi.login(email, password);
        setToken(token);
        setStoredUser(resolved);
        setUserState(resolved);
        setUser(resolved);
        return true;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Sign-in failed. Please try again.";
        setLoginError(message);
        return false;
      } finally {
        setIsLoggingIn(false);
      }
    },
    [setUser],
  );

  const logout = useCallback(() => {
    clearToken();
    setUserState(null);
    setLoginError(null);
    clearUser();
  }, [clearUser]);

  const value = useMemo<AuthState>(
    () => ({
      isAuthenticated: user !== null,
      user,
      isInitializing,
      isLoggingIn,
      loginErrorMessage: loginError,
      login,
      logout,
    }),
    [user, isInitializing, isLoggingIn, loginError, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Access the Hotel PMS auth state. Must be used inside `<AuthProvider>`. */
export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
