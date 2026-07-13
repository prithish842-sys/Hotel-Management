/**
 * Holds the resolved AuthUser for the currently signed-in user. The
 * AuthProvider writes here after a successful login so non-React consumers
 * can read the current user without subscribing to the React context.
 */

import type { AuthUser } from "@/types/domain";
import { create } from "zustand";

interface AuthStoreState {
  /** The signed-in user, or null when unauthenticated. */
  user: AuthUser | null;
  /** Set the resolved user. */
  setUser: (user: AuthUser | null) => void;
  /** Clear the user (sign-out). */
  clearUser: () => void;
}

export const useAuthStore = create<AuthStoreState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
}));
