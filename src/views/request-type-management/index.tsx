import Box from "@mui/material/Box";
import Container from "@mui/material/Container";

import { ProtectedRoute } from "src/components/protected-route";

import { RequestTypeManagementSection } from "./request-type-management-section";

export function RequestTypeManagement() {
  return (
    <ProtectedRoute allowedRoles={["administrator"]}>
      <Box component="main" sx={{ flex: 1 }}>
        <Container maxWidth="md">
          <RequestTypeManagementSection />
        </Container>
      </Box>
    </ProtectedRoute>
  );
}