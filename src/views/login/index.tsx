import Box from "@mui/material/Box";
import { Suspense } from "react";

import { GuestOnlyRoute } from "src/components/guest-only-route";

import { LoginSection } from "./login-section";

export function Login() {
  return (
    <GuestOnlyRoute>
      <Box component="main" sx={{ flex: 1 }}>
        <Suspense>
          <LoginSection />
        </Suspense>
      </Box>
    </GuestOnlyRoute>
  );
}