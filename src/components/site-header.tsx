"use client";

import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import NextLink from "next/link";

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

// Per-role panel links. Deliberately data, not a switch statement, so
// adding a role's link later (e.g. reports/management screens still
// pending in beldiai-frontend#4) is a one-line addition here rather than
// a new branch of markup.
const ROLE_NAV_LINKS: Record<Role, { href: string; label: string }[]> = {
  citizen: [],
  staff: [{ href: "/personel/taleplerim", label: "Taleplerim" }],
  administrator: [
    { href: "/yonetici/talepler", label: "Tüm Talepler" },
    { href: "/yonetici/raporlar", label: "Raporlar" },
    { href: "/yonetici/birimler", label: "Birimler" },
    { href: "/yonetici/personel", label: "Personel" },
    { href: "/yonetici/kategoriler", label: "Kategoriler" },
    { href: "/yonetici/tipler", label: "Tipler" },
  ],
};

export function SiteHeader() {
  const { user, refreshToken, clear } = useAuthStore();

  async function handleLogout() {
    const token = refreshToken;
    clear();
    if (token) {
      await logout(token);
    }
    // Hard navigation, not router.replace: guarantees a completely fresh
    // app state on /giris -- no lingering next param, no race with
    // ProtectedRoute's own redirect-on-logout effect (which exists for a
    // different case: an already-unauthenticated visit or an expired
    // session, not an explicit logout click).
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/giris";
  }

  const navLinks = user ? ROLE_NAV_LINKS[user.role] : [];

  return (
    <AppBar position="static" color="transparent" elevation={0}>
      <Toolbar sx={{ justifyContent: "space-between", gap: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
          <Typography
            variant="h3"
            component={NextLink}
            href="/"
            sx={{ textDecoration: "none", color: "inherit" }}
          >
            BeldiAI
          </Typography>

          {navLinks.length > 0 && (
            <Box sx={{ display: "flex", gap: 1 }}>
              {navLinks.map((link) => (
                <Button key={link.href} component={NextLink} href={link.href} size="small">
                  {link.label}
                </Button>
              ))}
            </Box>
          )}
        </Box>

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
