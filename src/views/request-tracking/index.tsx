import Box from "@mui/material/Box";

import { RequestTrackingSection } from "./request-tracking-section";

type RequestTrackingProps = {
  trackingCode: string;
};

/**
 * Composition root for `/talep/[code]`.
 *
 * Mirrors the other views' composition roots: the route file stays a thin
 * params reader and the page is assembled here from section components.
 */
export function RequestTracking({ trackingCode }: RequestTrackingProps) {
  return (
    <Box component="main" sx={{ flex: 1 }}>
      <RequestTrackingSection trackingCode={trackingCode} />
    </Box>
  );
}
