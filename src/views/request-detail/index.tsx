import Box from "@mui/material/Box";
import Container from "@mui/material/Container";

import { ProtectedRoute } from "src/components/protected-route";

import { RequestDetailSection } from "./request-detail-section";

type RequestDetailProps = {
  requestId: string;
};

export function StaffRequestDetail({ requestId }: RequestDetailProps) {
  return (
    <ProtectedRoute allowedRoles={["staff"]}>
      <Box component="main" sx={{ flex: 1 }}>
        <Container maxWidth="md">
          <RequestDetailSection requestId={requestId} backHref="/personel/taleplerim" />
        </Container>
      </Box>
    </ProtectedRoute>
  );
}

export function AdminRequestDetail({ requestId }: RequestDetailProps) {
  return (
    <ProtectedRoute allowedRoles={["administrator"]}>
      <Box component="main" sx={{ flex: 1 }}>
        <Container maxWidth="md">
          <RequestDetailSection requestId={requestId} backHref="/yonetici/talepler" />
        </Container>
      </Box>
    </ProtectedRoute>
  );
}
