import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { Suspense } from "react";

import { ProtectedRoute } from "src/components/protected-route";

import { RequestListSection } from "./request-list-section";

export function StaffRequestList() {
  return (
    <ProtectedRoute allowedRoles={["staff"]}>
      <Box component="main" sx={{ flex: 1 }}>
        <Container maxWidth="lg">
          <Typography variant="h2" sx={{ pt: { xs: 4, md: 6 } }}>
            Taleplerim
          </Typography>
          <Suspense>
            <RequestListSection basePath="/personel/taleplerim" />
          </Suspense>
        </Container>
      </Box>
    </ProtectedRoute>
  );
}

export function AdminRequestList() {
  return (
    <ProtectedRoute allowedRoles={["administrator"]}>
      <Box component="main" sx={{ flex: 1 }}>
        <Container maxWidth="lg">
          <Typography variant="h2" sx={{ pt: { xs: 4, md: 6 } }}>
            Tüm Talepler
          </Typography>
          <Suspense>
            <RequestListSection basePath="/yonetici/talepler" showDepartmentFilter />
          </Suspense>
        </Container>
      </Box>
    </ProtectedRoute>
  );
}
