import Box from "@mui/material/Box";
import { Suspense } from "react";

import { LoginSection } from "./login-section";

/**
 * Composition root for `/giris`.
 *
 * Mirrors the homepage's composition root: the route file stays a one-liner
 * and the page is assembled here from section components.
 */
export function Login() {
  return (
    <Box component="main" sx={{ flex: 1 }}>
      <Suspense>
        <LoginSection />
      </Suspense>
    </Box>
  );
}