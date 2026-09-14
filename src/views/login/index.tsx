import Box from "@mui/material/Box";
import { Suspense } from "react";

import { GuestOnlyRoute } from "src/components/guest-only-route";

import { LoginSection } from "./login-section";

/**
 * Composition root for `/giris`.
 *
 * Mirrors the homepage's composition root: the route file stays a one-liner
 * and the page is assembled here from section components. Suspense wraps the
 * guard too, since both it and the form read `next` from the search params.
 */
export function Login() {
  return (
    <Suspense>
      <GuestOnlyRoute>
        <Box component="main" sx={{ flex: 1 }}>
          <LoginSection />
        </Box>
      </GuestOnlyRoute>
    </Suspense>
  );
}
