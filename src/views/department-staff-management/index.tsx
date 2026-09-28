import Box from "@mui/material/Box";
import Container from "@mui/material/Container";

import { ProtectedRoute } from "src/components/protected-route";

import { DepartmentStaffManagementSection } from "./department-staff-management-section";

export function DepartmentStaffManagement() {
  return (
    <ProtectedRoute allowedRoles={["administrator"]}>
      <Box component="main" sx={{ flex: 1 }}>
        <Container maxWidth="md">
          <DepartmentStaffManagementSection />
        </Container>
      </Box>
    </ProtectedRoute>
  );
}