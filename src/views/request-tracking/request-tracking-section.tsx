"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import axios from "axios";
import { useState } from "react";

import { useRequest } from "src/hooks/useRequests";

type RequestTrackingSectionProps = {
  trackingCode: string;
};

const DATE_FORMATTER = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "long",
  timeStyle: "short",
});

/**
 * Client component: it owns the fetch and copy-to-clipboard state. The
 * composition root around it stays a server component, so only this
 * subtree ships to the browser.
 */
export function RequestTrackingSection({ trackingCode }: RequestTrackingSectionProps) {
  // Accept a code typed in lowercase or with stray whitespace, same as the
  // homepage's TrackRequestSection does before it navigates here.
  const normalizedCode = trackingCode.trim().toUpperCase();
  const { request, error, isLoading } = useRequest(normalizedCode);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(normalizedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access denied or unavailable; nothing to recover here.
    }
  }

  if (isLoading) {
    return (
      <Box component="section" sx={{ py: { xs: 8, md: 12 } }}>
        <Container
          maxWidth="sm"
          sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 240 }}
        >
          <CircularProgress aria-label="Talep yükleniyor" />
        </Container>
      </Box>
    );
  }

  if (error !== undefined) {
    const notFound = axios.isAxiosError(error) && error.response?.status === 404;

    return (
      <Box component="section" sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="sm">
          <Typography variant="h2" align="center" gutterBottom>
            {notFound ? "Talep bulunamadı" : "Bir şeyler ters gitti"}
          </Typography>
          <Typography variant="body2" align="center" color="text.secondary">
            {notFound
              ? `"${normalizedCode}" koduyla eşleşen bir talep bulamadık. Kodu kontrol edip tekrar deneyin.`
              : "Talebiniz şu anda görüntülenemiyor. Lütfen daha sonra tekrar deneyin."}
          </Typography>
        </Container>
      </Box>
    );
  }

  if (request === undefined) {
    return null;
  }

  return (
    <Box component="section" sx={{ py: { xs: 8, md: 12 } }}>
      <Container maxWidth="sm">
        <Typography variant="h2" align="center" gutterBottom>
          Talebiniz alındı
        </Typography>

        <Card variant="outlined" sx={{ mt: 4 }}>
          <CardContent>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Takip kodu
            </Typography>
            <Stack direction="row" spacing={2} sx={{ mb: 2, alignItems: "center" }}>
              <Typography variant="h3" sx={{ fontFamily: "monospace", letterSpacing: 1 }}>
                {request.tracking_code}
              </Typography>
              <Button size="small" variant="outlined" onClick={handleCopy}>
                {copied ? "Kopyalandı" : "Kopyala"}
              </Button>
            </Stack>
            <Alert severity="warning" sx={{ mb: 3 }}>
              Bu kodu kaybetmeyin: talebinizi tekrar sorgulamanın tek yolu bu koddur.
            </Alert>

            <Divider sx={{ my: 2 }} />

            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
              <Chip label={`İnceleme: ${request.review_status}`} />
              <Chip label={`Çözüm: ${request.resolution_status}`} />
            </Stack>

            <Typography variant="body2" color="text.secondary" gutterBottom>
              Açıklama
            </Typography>
            <Typography variant="body1" sx={{ mb: 2, whiteSpace: "pre-wrap" }}>
              {request.description}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Açılış tarihi: {DATE_FORMATTER.format(new Date(request.created_at))}
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
