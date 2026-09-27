import Box from "@mui/material/Box";
import Container from "@mui/material/Container";

import { ProtectedRoute } from "src/components/protected-route";

import { RequestCategoryManagementSection } from "./request-category-management-section";

export function RequestCategoryManagement() {
  return (
    <ProtectedRoute allowedRoles={["administrator"]}>
      <Box component="main" sx={{ flex: 1 }}>
        <Container maxWidth="md">
          <RequestCategoryManagementSection />
        </Container>
      </Box>
    </ProtectedRoute>
  );
}