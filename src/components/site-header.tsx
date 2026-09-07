"use client";

import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import NextLink from "next/link";
import { useRouter } from "next/navigation";

import { logout } from "src/actions/auth";
import { useAuthStore } from "src/store/authStore";
import type { Role } from "src/types/auth";

// The token only ever carries id + role (see src/utils/token.py on the
// backend) -- there's no profile-fetch endpoint for staff/administrator
// accounts yet, so a display name isn't available for every role. Showing
// the role consistently is the honest, uniform option until that exists.
const ROLE_LABELS: Record<Role, string> = {
  citizen: "Vatandaş",
  staff: "Birim personeli",
  administrator: "Yönetici",
};

export function SiteHeader() {
  const router = useRouter();
  const { user, refreshToken, clear } = useAuthStore();

  async function handleLogout() {
    if (refreshToken) {
      await logout(refreshToken);
    }
    clear();
    
  }

  return (
    <AppBar position="static" color="transparent" elevation={0}>
      <Toolbar sx={{ justifyContent: "space-between" }}>
        <Typography variant="h3" component={NextLink} href="/" sx={{ textDecoration: "none", color: "inherit" }}>
          BeldiAI
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {user ? (
            <>
              <Typography variant="body2" color="text.secondary">
                {ROLE_LABELS[user.role]}
              </Typography>
              <Button variant="outlined" size="small" onClick={handleLogout}>
                Çıkış yap
              </Button>
            </>
          ) : (
            <>
              <Button component={NextLink} href="/giris" size="small">
                Giriş yap
              </Button>
              <Button component={NextLink} href="/kayit" variant="contained" size="small">
                Kayıt ol
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}