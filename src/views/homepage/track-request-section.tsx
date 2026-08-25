"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/navigation";
import { useState } from "react";

// Mirrors the backend's generate_tracking_code: "TR-" plus 10 characters drawn
// from a 32-symbol alphabet with I/O/0/1 left out.
const TRACKING_CODE_PATTERN = /^TR-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{10}$/;

/**
 * Client component: it owns form state. The sections around it stay server
 * components, so only this subtree ships to the browser.
 */
export function TrackRequestSection() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const normalized = code.trim().toUpperCase();

    if (!TRACKING_CODE_PATTERN.test(normalized)) {
      setError("Takip kodu TR- ile başlayan 13 karakter olmalı.");
      return;
    }

    setError(null);
    router.push(`/talep/${normalized}`);
  }

  return (
    <Box
      component="section"
      id="talep-takip"
      sx={{ bgcolor: "action.hover", py: { xs: 8, md: 12 } }}
    >
      <Container maxWidth="sm">
        <Typography variant="h2" align="center" gutterBottom>
          Talebinizi takip edin
        </Typography>
        <Typography variant="body2" align="center" color="text.secondary">
          Talep oluştururken size verilen kodu girin. Üye girişi gerekmez.
        </Typography>

        <Stack
          component="form"
          onSubmit={handleSubmit}
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ mt: 4 }}
        >
          <TextField
            fullWidth
            label="Takip kodu"
            placeholder="TR-XXXXXXXXXX"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            error={error !== null}
            helperText={error}
            slotProps={{ htmlInput: { maxLength: 13, "aria-label": "Takip kodu" } }}
          />
          <Button type="submit" variant="contained" size="large" sx={{ px: 4 }}>
            Sorgula
          </Button>
        </Stack>
      </Container>
    </Box>
  );
}
