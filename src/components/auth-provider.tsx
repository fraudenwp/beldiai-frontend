"use client";

import { useEffect } from "react";

import { refreshAccessToken } from "src/lib/axios";
import { useAuthStore } from "src/store/authStore";

/**
 * Runs on app load, and again whenever this page is restored from the
 * browser's back/forward cache (bfcache).
 *
 * On load: if a refresh token survived from a previous session
 * (localStorage), silently exchanges it for a fresh access token so the
 * citizen doesn't have to log in again after a reload. If there's no
 * refresh token, clears any stale in-memory user.
 *
 * On bfcache restore: Chrome/Safari can resume a frozen JS snapshot of a
 * page instead of re-running any script -- if that snapshot was captured
 * while logged in, the header would still show "Çıkış yap" after a real
 * logout that happened on a page visited afterwards. Re-checking against
 * localStorage's *current* refresh token (not the frozen in-memory one)
 * corrects it, closing the gap where Back could otherwise reach a
 * protected page using stale, already-revoked credentials.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    async function syncFromStorage() {
      const { refreshToken } = useAuthStore.getState();
      if (refreshToken) {
        await refreshAccessToken();
      } else {
        useAuthStore.getState().clear();
      }
      useAuthStore.getState().setHydrated();
    }

    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        void syncFromStorage();
      }
    }

    window.addEventListener("pageshow", handlePageShow);

    if (useAuthStore.persist.hasHydrated()) {
      void syncFromStorage();
    } else {
      const unsubscribe = useAuthStore.persist.onFinishHydration(() => {
        void syncFromStorage();
      });
      return () => {
        unsubscribe();
        window.removeEventListener("pageshow", handlePageShow);
      };
    }

    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  return children;
}