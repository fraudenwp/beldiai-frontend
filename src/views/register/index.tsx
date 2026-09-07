import Box from "@mui/material/Box";
import { Suspense } from "react";

import { RegisterSection } from "./register-section";

/**
 * Composition root for `/kayit`.
 *
 * Mirrors the homepage's composition root: the route file stays a one-liner
 * and the page is assembled here from section components.
 */
export function Register() {
  return (
    <Box component="main" sx={{ flex: 1 }}>
      <Suspense>
        <RegisterSection />
      </Suspense>
    </Box>
  );
}