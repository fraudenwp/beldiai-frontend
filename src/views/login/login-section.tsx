"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import NextLink from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Controller } from "react-hook-form";

import { login } from "src/actions/auth";
import { useLoginForm } from "src/hooks/useLoginForm";
import { safeNextPath } from "src/lib/safe-next-path";
import { useAuthStore } from "src/store/authStore";
import type { LoginInput } from "src/types/auth";

/**
 * Client component: it owns form state. The composition root around it stays
 * a server component, so only this subtree ships to the browser.
 */
export function LoginSection() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const setTokens = useAuthStore((state) => state.setTokens);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useLoginForm();

  async function onSubmit(data: LoginInput) {
    setSubmitError(null);
    const result = await login(data);

    if (result.success) {
      setTokens(result.tokens.access_token, result.tokens.refresh_token);
      router.push(next);
      return;
    }

    setSubmitError(
      result.error === "invalid-credentials"
        ? "E-posta veya parola hatalı."
        : "Giriş yapılamadı. Lütfen daha sonra tekrar deneyin.",
    );
  }

  return (
    <Box component="section" sx={{ py: { xs: 8, md: 12 } }}>
      <Container maxWidth="sm">
        <Typography variant="h2" align="center" gutterBottom>
          Giriş yap
        </Typography>

        {submitError !== null && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {submitError}
          </Alert>
        )}

        <Stack component="form" onSubmit={handleSubmit(onSubmit)} spacing={3} noValidate>
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="E-posta"
                type="email"
                autoComplete="email"
                required
                fullWidth
                error={errors.email !== undefined}
                helperText={errors.email?.message}
              />
            )}
          />

          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Parola"
                type="password"
                autoComplete="current-password"
                required
                fullWidth
                error={errors.password !== undefined}
                helperText={errors.password?.message}
              />
            )}
          />

          <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
            {isSubmitting ? "Giriş yapılıyor…" : "Giriş yap"}
          </Button>
        </Stack>

        <Typography variant="body2" align="center" sx={{ mt: 3 }}>
          Hesabınız yok mu?{" "}
          <NextLink href={`/kayit${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}>
            Kayıt olun
          </NextLink>
        </Typography>
      </Container>
    </Box>
  );
}
