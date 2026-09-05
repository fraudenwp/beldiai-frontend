"use client";

import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuthStore } from "src/store/authStore";
import type { Role } from "src/types/auth";

type ProtectedRouteProps = {
  children: React.ReactNode;
  /** Omit to allow any authenticated role. */
  allowedRoles?: Role[];
};

/**
 * Gates a page behind login (and optionally a role). Three states:
 *
 * 1. Not hydrated yet (silent refresh from AuthProvider still running):
 *    show a spinner, render nothing else -- this is what stops protected
 *    content flashing before a redirect.
 * 2. Hydrated, no user: redirect to /giris?next=<here>, in an effect (never
 *    during render) so it doesn't return here after logging in but before
 *    the intended page.
 * 3. Hydrated, wrong role: a real "yetkiniz yok" screen, not a blank one.
 */
export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, hydrated } = useAuthStore();

  const isAllowed = user !== null && (allowedRoles === undefined || allowedRoles.includes(user.role));

  useEffect(() => {
    if (hydrated && user === null) {
      router.replace(`/giris?next=${encodeURIComponent(pathname)}`);
    }
  }, [hydrated, user, pathname, router]);

  if (!hydrated || (user === null && !isAllowed)) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 12 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!isAllowed) {
    return (
      <Container maxWidth="sm" sx={{ py: 12, textAlign: "center" }}>
        <Typography variant="h2" gutterBottom>
          Bu sayfaya erişim yetkiniz yok
        </Typography>
        <Typography color="text.secondary">
          Bu içerik hesabınızın rolüne açık değil.
        </Typography>
      </Container>
    );
  }

  return children;
}