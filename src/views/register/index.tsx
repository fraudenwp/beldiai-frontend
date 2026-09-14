import Box from "@mui/material/Box";
import { Suspense } from "react";

import { GuestOnlyRoute } from "src/components/guest-only-route";

import { RegisterSection } from "./register-section";

/**
 * Composition root for `/kayit`.
 *
 * Mirrors the homepage's composition root: the route file stays a one-liner
 * and the page is assembled here from section components. Suspense wraps the
 * guard too, since both it and the form read `next` from the search params.
 */
export function Register() {
  return (
    <Suspense>
      <GuestOnlyRoute>
        <Box component="main" sx={{ flex: 1 }}>
          <RegisterSection />
        </Box>
      </GuestOnlyRoute>
    </Suspense>
  );
}
