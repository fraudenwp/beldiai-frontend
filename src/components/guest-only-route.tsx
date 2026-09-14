"use client";

import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { safeNextPath } from "src/lib/safe-next-path";
import { useAuthStore } from "src/store/authStore";

/**
 * Inverse of ProtectedRoute: /giris and /kayit are for logged-out visitors
 * only. An already-authenticated user landing here (e.g. via the Back
 * button after logging in) is redirected away immediately, rather than
 * being shown a login form while the header still reflects an active
 * session -- that combination is confusing and has no legitimate use.
 *
 * The redirect goes to `next`, the same target the login/register form
 * navigates to after a successful submit. Both fire right after the tokens
 * are stored, so if they pointed at different places the later one would
 * win and ProtectedRoute's "return here after logging in" would be lost.
 */
export function GuestOnlyRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const { user, hydrated } = useAuthStore();

  useEffect(() => {
    if (hydrated && user !== null) {
      router.replace(next);
    }
  }, [hydrated, user, next, router]);

  if (!hydrated || user !== null) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 12 }}>
        <CircularProgress />
      </Box>
    );
  }

  return children;
}
