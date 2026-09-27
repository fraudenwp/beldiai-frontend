import Box from "@mui/material/Box";
import Container from "@mui/material/Container";

import { ProtectedRoute } from "src/components/protected-route";

import { DepartmentManagementSection } from "./department-management-section";

export function DepartmentManagement() {
  return (
    <ProtectedRoute allowedRoles={["administrator"]}>
      <Box component="main" sx={{ flex: 1 }}>
        <Container maxWidth="md">
          <DepartmentManagementSection />
        </Container>
      </Box>
    </ProtectedRoute>
  );
}