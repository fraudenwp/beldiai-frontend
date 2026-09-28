import Box from "@mui/material/Box";
import Container from "@mui/material/Container";

import { ProtectedRoute } from "src/components/protected-route";

import { ReportSection } from "./report-section";

export function Report() {
  return (
    <ProtectedRoute allowedRoles={["administrator"]}>
      <Box component="main" sx={{ flex: 1 }}>
        <Container maxWidth="lg">
          <ReportSection />
        </Container>
      </Box>
    </ProtectedRoute>
  );
}