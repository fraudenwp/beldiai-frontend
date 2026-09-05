import { create } from "zustand";
import { persist } from "zustand/middleware";

import { decodeToken, isTokenExpired } from "src/lib/jwt";
import type { DecodedToken, Role } from "src/types/auth";

/**
 * Token storage, deliberately split across two lifetimes:
 *
 * - accessToken lives in memory only (this store, not persisted). It's
 *   short-lived (30 min on the backend) and read on every request by the
 *   axios interceptor; losing it on a hard refresh is fine because...
 * - refreshToken is the one piece persisted to localStorage. The backend's
 *   /auth/refresh and /auth/logout both expect it in a JSON body, not a
 *   cookie, so it has to be something client JS can read -- an httpOnly
 *   cookie can't be attached to those requests without a server-side proxy,
 *   which is out of scope here. This does mean a stolen refresh token is
 *   usable until it's revoked or expires (7 days); that's the tradeoff of
 *   not having a BFF layer, and it's the backend's endpoint shape that
 *   forces the choice, not a preference for localStorage.
 *
 * On app start (see AuthProvider), the refresh token in localStorage is used
 * to silently mint a fresh access token, so "session persists across reload"
 * holds even though the access token itself doesn't survive a reload.
 */

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  hydrated: boolean;
  user: { id: string; role: Role } | null;

  setTokens: (accessToken: string, refreshToken: string | null) => void;
  setHydrated: () => void;
  clear: () => void;
};

function userFromAccessToken(accessToken: string | null): { id: string; role: Role } | null {
  if (!accessToken) return null;
  const decoded = decodeToken(accessToken);
  if (!decoded || decoded.type !== "access" || isTokenExpired(decoded)) return null;
  return { id: decoded.sub, role: decoded.role };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      hydrated: false,
      user: null,

      setTokens: (accessToken, refreshToken) =>
        set({
          accessToken,
          refreshToken: refreshToken ?? get().refreshToken,
          user: userFromAccessToken(accessToken),
        }),

      setHydrated: () => set({ hydrated: true }),

      clear: () => set({ accessToken: null, refreshToken: null, user: null }),
    }),
    {
      name: "beldiai-auth",
      // Only the refresh token is persisted -- see the module docstring above.
      partialize: (state) => ({ refreshToken: state.refreshToken }),
    }
  )
);

export type { DecodedToken };