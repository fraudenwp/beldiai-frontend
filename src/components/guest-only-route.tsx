"use client";

import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuthStore } from "src/store/authStore";

/**
 * Inverse of ProtectedRoute: /giris and /kayit are for logged-out visitors
 * only. An already-authenticated user landing here (e.g. via the Back
 * button after logging in) is redirected away immediately, rather than
 * being shown a login form while the header still reflects an active
 * session -- that combination is confusing and has no legitimate use.
 */
export function GuestOnlyRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, hydrated } = useAuthStore();

  useEffect(() => {
    if (hydrated && user !== null) {
      router.replace("/");
    }
  }, [hydrated, user, router]);

  if (!hydrated || user !== null) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 12 }}>
        <CircularProgress />
      </Box>
    );
  }

  return children;
}