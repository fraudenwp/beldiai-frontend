import Box from "@mui/material/Box";

import { HeroSection } from "./hero-section";
import { HowItWorksSection } from "./how-it-works-section";
import { TrackRequestSection } from "./track-request-section";

/**
 * Composition root for `/`.
 *
 * The route file stays a one-liner and every page is assembled here from
 * section components. Sections own their own layout and data, so a section
 * can be reordered, reused on another page or dropped without touching the
 * route.
 */
export function Homepage() {
  return (
    <Box component="main" sx={{ flex: 1 }}>
      <HeroSection />
      <HowItWorksSection />
      <TrackRequestSection />
    </Box>
  );
}
