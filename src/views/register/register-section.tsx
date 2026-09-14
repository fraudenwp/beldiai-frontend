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

import { register } from "src/actions/auth";
import { useRegisterForm } from "src/hooks/useRegisterForm";
import { safeNextPath } from "src/lib/safe-next-path";
import { useAuthStore } from "src/store/authStore";
import type { RegisterInput } from "src/types/auth";

/**
 * Client component: it owns form state. The composition root around it stays
 * a server component, so only this subtree ships to the browser.
 */
export function RegisterSection() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const setTokens = useAuthStore((state) => state.setTokens);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useRegisterForm();

  async function onSubmit(data: RegisterInput) {
    setSubmitError(null);
    const result = await register(data);

    if (result.success) {
      setTokens(result.tokens.access_token, result.tokens.refresh_token);
      router.push(next);
      return;
    }

    setSubmitError(
      result.error === "email-taken"
        ? "Bu e-posta adresi zaten kayıtlı."
        : "Kayıt oluşturulamadı. Lütfen daha sonra tekrar deneyin.",
    );
  }

  return (
    <Box component="section" sx={{ py: { xs: 8, md: 12 } }}>
      <Container maxWidth="sm">
        <Typography variant="h2" align="center" gutterBottom>
          Hesap oluştur
        </Typography>

        {submitError !== null && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {submitError}
          </Alert>
        )}

        <Stack component="form" onSubmit={handleSubmit(onSubmit)} spacing={3} noValidate>
          <Controller
            name="username"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Kullanıcı adı"
                autoComplete="username"
                required
                fullWidth
                error={errors.username !== undefined}
                helperText={errors.username?.message}
              />
            )}
          />

          <Controller
            name="full_name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Ad soyad"
                autoComplete="name"
                required
                fullWidth
                error={errors.full_name !== undefined}
                helperText={errors.full_name?.message}
              />
            )}
          />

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
                autoComplete="new-password"
                required
                fullWidth
                error={errors.password !== undefined}
                helperText={errors.password?.message}
              />
            )}
          />

          <Controller
            name="passwordConfirm"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Parola (tekrar)"
                type="password"
                autoComplete="new-password"
                required
                fullWidth
                error={errors.passwordConfirm !== undefined}
                helperText={errors.passwordConfirm?.message}
              />
            )}
          />

          <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
            {isSubmitting ? "Hesap oluşturuluyor…" : "Hesap oluştur"}
          </Button>
        </Stack>

        <Typography variant="body2" align="center" sx={{ mt: 3 }}>
          Zaten hesabınız var mı?{" "}
          <NextLink href={`/giris${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}>
            Giriş yapın
          </NextLink>
        </Typography>
      </Container>
    </Box>
  );
}
