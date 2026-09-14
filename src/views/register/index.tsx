import Box from "@mui/material/Box";
import { Suspense } from "react";

import { GuestOnlyRoute } from "src/components/guest-only-route";

import { RegisterSection } from "./register-section";

export function Register() {
  return (
    <GuestOnlyRoute>
      <Box component="main" sx={{ flex: 1 }}>
        <Suspense>
          <RegisterSection />
        </Suspense>
      </Box>
    </GuestOnlyRoute>
  );
}