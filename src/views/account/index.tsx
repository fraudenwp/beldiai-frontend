"use client";

import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";

import { ProtectedRoute } from "src/components/protected-route";
import { useAuthStore } from "src/store/authStore";

const ROLE_LABELS = {
  citizen: "Vatandaş",
  staff: "Birim personeli",
  administrator: "Yönetici",
} as const;

/**
 * Composition root for `/hesabim`.
 *
 * Deliberately minimal: this issue is only the login/protection layer, not
 * the citizen/staff/administrator panels themselves (out of scope). This
 * page exists to prove ProtectedRoute actually works end to end.
 */
export function Account() {
  return (
    <ProtectedRoute>
      <AccountContent />
    </ProtectedRoute>
  );
}

function AccountContent() {
  const user = useAuthStore((state) => state.user);

  return (
    <Box component="main" sx={{ flex: 1, py: { xs: 8, md: 12 } }}>
      <Container maxWidth="sm">
        <Typography variant="h2" gutterBottom>
          Hesabım
        </Typography>
        {user && (
          <Typography color="text.secondary">
            Hesap türü: {ROLE_LABELS[user.role]}
          </Typography>
        )}
      </Container>
    </Box>
  );
}