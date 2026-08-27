import Box from "@mui/material/Box";

import { RequestFormSection } from "./request-form-section";

/**
 * Composition root for `/talep/yeni`.
 *
 * Mirrors the homepage's composition root: the route file stays a one-liner
 * and the page is assembled here from section components.
 */
export function RequestForm() {
  return (
    <Box component="main" sx={{ flex: 1 }}>
      <RequestFormSection />
    </Box>
  );
}
