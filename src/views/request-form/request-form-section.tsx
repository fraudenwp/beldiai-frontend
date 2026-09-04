"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Container from "@mui/material/Container";
import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller } from "react-hook-form";

import { createRequest } from "src/actions/request";
import { uploadRequestFiles } from "src/actions/request-file";
import type { UploadRequestFilesResult } from "src/actions/request-file";
import { useRequestForm } from "src/hooks/useRequestForm";
import type { RequestCreate } from "src/types/request";

import { RequestFilePicker } from "./request-file-picker";

// How long the file-upload-warning stays on screen before the redirect
// fires. The request itself is already created at this point -- a failed
// attachment must not lose it -- but the user still needs a moment to read
// which files didn't make it before being navigated away from the alert.
const FILE_WARNING_DISPLAY_MS = 6000;

function describeUploadError(error: UploadRequestFilesResult["failed"][number]["error"]): string {
  switch (error) {
    case "file-type-not-allowed":
      return "desteklenmeyen dosya türü";
    case "file-too-large":
      return "dosya çok büyük";
    case "request-not-found":
      return "ilgili talep bulunamadı";
    case "unknown":
      return "dosya yüklenemedi";
  }
}

/**
 * Client component: it owns form state. The composition root around it stays
 * a server component, so only this subtree ships to the browser.
 */
export function RequestFormSection() {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fileWarning, setFileWarning] = useState<string | null>(null);
  // File inputs can't be controlled, so the selected files live outside
  // react-hook-form's own state.
  const [files, setFiles] = useState<File[]>([]);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useRequestForm();

  async function onSubmit(data: RequestCreate) {
    setSubmitError(null);
    setFileWarning(null);
    // The schema accepts "" for optional text fields (that's what an empty
    // TextField submits); normalize to null before it reaches the API.
    const payload: RequestCreate = {
      ...data,
      guest_name: data.guest_name === "" ? null : data.guest_name,
      guest_email: data.guest_email === "" ? null : data.guest_email,
      neighbourhood: data.neighbourhood === "" ? null : data.neighbourhood,
      street: data.street === "" ? null : data.street,
    };
    const result = await createRequest(payload);

    if (!result.success) {
      setSubmitError(
        result.error === "validation"
          ? "Girdiğiniz bilgilerde bir sorun var. Lütfen alanları kontrol edip tekrar deneyin."
          : "Talebiniz gönderilemedi. Lütfen daha sonra tekrar deneyin.",
      );
      return;
    }

    if (files.length > 0) {
      try {
        const uploadResult = await uploadRequestFiles(result.request.tracking_code, files);

        if (uploadResult.failed.length > 0) {
          setFileWarning(
            uploadResult.failed
              .map(({ fileName, error }) => `${fileName}: ${describeUploadError(error)}`)
              .join(" · "),
          );
          window.scrollTo({ top: 0, behavior: "smooth" });
          // The request already exists -- one bad attachment must not strand
          // the user on this form. Give them a few seconds to read which
          // files failed, then move on to the tracking page regardless.
          await new Promise((resolve) => setTimeout(resolve, FILE_WARNING_DISPLAY_MS));
        }
      } catch {
        // uploadRequestFiles itself can reject before ever running -- e.g.
        // Next.js's own Server Action body-size limit rejects the RPC call
        // before uploadSingleFile's try/catch is ever reached. The request
        // already exists at this point, so the user still needs to reach
        // the tracking page; they just get a generic warning instead of a
        // per-file breakdown, since we have no per-file detail to show.
        setFileWarning("Dosyalarınız yüklenemedi. Talebinizi takip sayfasından tekrar deneyebilirsiniz.");
        window.scrollTo({ top: 0, behavior: "smooth" });
        await new Promise((resolve) => setTimeout(resolve, FILE_WARNING_DISPLAY_MS));
      }
    }

    router.push(`/talep/${result.request.tracking_code}`);
  }

  return (
    <Box component="section" sx={{ py: { xs: 8, md: 12 } }}>
      <Container maxWidth="sm">
        <Typography variant="h2" align="center" gutterBottom>
          Talep oluştur
        </Typography>
        <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 4 }}>
          Üye olmadan da talep açabilirsiniz. Size özel bir takip kodu vereceğiz.
        </Typography>

        {submitError !== null && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {submitError}
          </Alert>
        )}

        {fileWarning !== null && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            Talebiniz oluşturuldu, ancak bazı dosyalar yüklenemedi: {fileWarning}
          </Alert>
        )}

        <Stack component="form" onSubmit={handleSubmit(onSubmit)} spacing={3} noValidate>
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                value={field.value ?? ""}
                label="Açıklama"
                placeholder="Talebinizi ayrıntılı şekilde anlatın"
                multiline
                minRows={4}
                required
                fullWidth
                error={errors.description !== undefined}
                helperText={errors.description?.message}
              />
            )}
          />

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="guest_name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  value={field.value ?? ""}
                  label="Ad soyad"
                  fullWidth
                  error={errors.guest_name !== undefined}
                  helperText={errors.guest_name?.message}
                />
              )}
            />
            <Controller
              name="guest_email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  value={field.value ?? ""}
                  label="E-posta"
                  type="email"
                  fullWidth
                  error={errors.guest_email !== undefined}
                  helperText={errors.guest_email?.message}
                />
              )}
            />
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="neighbourhood"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  value={field.value ?? ""}
                  label="Mahalle"
                  fullWidth
                  error={errors.neighbourhood !== undefined}
                  helperText={errors.neighbourhood?.message}
                />
              )}
            />
            <Controller
              name="street"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  value={field.value ?? ""}
                  label="Sokak"
                  fullWidth
                  error={errors.street !== undefined}
                  helperText={errors.street?.message}
                />
              )}
            />
          </Stack>

          <Box>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Fotoğraf, video veya belge ekleyin (opsiyonel)
            </Typography>
            <RequestFilePicker files={files} onChange={setFiles} disabled={isSubmitting} />
          </Box>

          <Controller
            name="is_anonymous"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={field.value ?? false}
                    onChange={(event) => field.onChange(event.target.checked)}
                  />
                }
                label="Talebimi anonim gönder"
              />
            )}
          />

          <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
            {isSubmitting ? "Gönderiliyor…" : "Talebi gönder"}
          </Button>
        </Stack>
      </Container>
    </Box>
  );
}
