"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import NextLink from "next/link";
import { useState } from "react";

import { useDepartments } from "src/hooks/useDepartments";
import { useRequestById } from "src/hooks/useRequests";
import { useRequestHistory } from "src/hooks/useRequestHistory";
import { updateRequest } from "src/lib/request-mutations";

const REVIEW_STATUS_OPTIONS = ["onay bekliyor", "onaylandı", "onaylanmadı"] as const;
const RESOLUTION_STATUS_OPTIONS = ["devam ediyor", "çözüldü", "çözülemedi"] as const;

type RequestDetailSectionProps = {
  requestId: string;
  backHref: string;
};

export function RequestDetailSection({ requestId, backHref }: RequestDetailSectionProps) {
  const { request, error, isLoading, mutate: mutateRequest } = useRequestById(requestId);
  const { history, mutate: mutateHistory } = useRequestHistory(requestId);
  const { departments } = useDepartments();

  const [pendingField, setPendingField] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function applyUpdate(payload: Record<string, string>, field: string) {
    setActionError(null);
    setPendingField(field);
    const result = await updateRequest(requestId, payload);
    setPendingField(null);

    if (!result.success) {
      setActionError("Güncelleme yapılamadı. Lütfen daha sonra tekrar deneyin.");
      return;
    }
    await mutateRequest(result.request, { revalidate: false });
    await mutateHistory();
  }

  function handleReviewStatusChange(value: string) {
    if (!request || value === request.review_status) return;
    void applyUpdate({ review_status: value }, "review_status");
  }

  function handleResolutionStatusChange(value: string) {
    if (!request || value === request.resolution_status) return;
    void applyUpdate({ resolution_status: value }, "resolution_status");
  }

  function handleDepartmentChange(value: string) {
    if (!request || value === (request.department_id ?? "")) return;
    void applyUpdate({ department_id: value }, "department_id");
  }

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !request) {
    return <Alert severity="error">Talep bulunamadı ya da yüklenemedi.</Alert>;
  }

  const departmentName = request.department_id
    ? departments?.departments.find((d) => d.id === request.department_id)?.name
    : null;

  return (
    <Box sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="body2" component={NextLink} href={backHref} sx={{ display: "inline-block", mb: 3 }}>
        ← Listeye dön
      </Typography>

      <Typography variant="h2" gutterBottom>
        {request.tracking_code}
      </Typography>

      {actionError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {actionError}
        </Alert>
      )}

      <Stack spacing={3} sx={{ maxWidth: 640 }}>
        <Box>
          <Typography variant="subtitle2" color="text.secondary">
            Açıklama
          </Typography>
          <Typography>{request.description}</Typography>
        </Box>

        <Box>
          <Typography variant="subtitle2" color="text.secondary">
            İletişim
          </Typography>
          <Typography>
            {request.is_anonymous
              ? "Anonim talep"
              : request.guest_name || request.guest_email || "Kayıtlı kullanıcı"}
          </Typography>
        </Box>

        {(request.neighbourhood || request.street) && (
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Konum
            </Typography>
            <Typography>
              {[request.neighbourhood, request.street].filter(Boolean).join(", ")}
            </Typography>
          </Box>
        )}

        <Divider />

        <FormControl size="small" sx={{ maxWidth: 260 }}>
          <InputLabel>İnceleme durumu</InputLabel>
          <Select
            label="İnceleme durumu"
            value={request.review_status}
            disabled={pendingField === "review_status"}
            onChange={(event) => handleReviewStatusChange(event.target.value)}
          >
            {REVIEW_STATUS_OPTIONS.map((status) => (
              <MenuItem key={status} value={status}>
                {status}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ maxWidth: 260 }}>
          <InputLabel>Çözüm durumu</InputLabel>
          <Select
            label="Çözüm durumu"
            value={request.resolution_status}
            disabled={pendingField === "resolution_status"}
            onChange={(event) => handleResolutionStatusChange(event.target.value)}
          >
            {RESOLUTION_STATUS_OPTIONS.map((status) => (
              <MenuItem key={status} value={status}>
                {status}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ maxWidth: 260 }}>
          <InputLabel>Birim</InputLabel>
          <Select
            label="Birim"
            value={request.department_id ?? ""}
            disabled={pendingField === "department_id"}
            onChange={(event) => handleDepartmentChange(event.target.value)}
          >
            <MenuItem value="">Atanmamış</MenuItem>
            {departments?.departments.map((department) => (
              <MenuItem key={department.id} value={department.id}>
                {department.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {departmentName && (
          <Typography variant="caption" color="text.secondary">
            Şu an: {departmentName}
          </Typography>
        )}

        <Divider />

        <Box>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
            Geçmiş
          </Typography>
          {!history && <CircularProgress size={20} />}
          {history &&
            history.review_status_histories.length === 0 &&
            history.resolution_status_histories.length === 0 &&
            history.department_assignment_histories.length === 0 && (
              <Typography color="text.secondary">Henüz bir değişiklik kaydı yok.</Typography>
            )}
          {history && (
            <Stack spacing={1}>
              {history.review_status_histories.map((entry) => (
                <Typography key={entry.id} variant="body2">
                  {new Date(entry.created_at).toLocaleString("tr-TR")} — İnceleme durumu:{" "}
                  {entry.status}
                </Typography>
              ))}
              {history.resolution_status_histories.map((entry) => (
                <Typography key={entry.id} variant="body2">
                  {new Date(entry.created_at).toLocaleString("tr-TR")} — Çözüm durumu:{" "}
                  {entry.status}
                </Typography>
              ))}
              {history.department_assignment_histories.map((entry) => (
                <Typography key={entry.id} variant="body2">
                  {new Date(entry.created_at).toLocaleString("tr-TR")} — Birim ataması değişti
                </Typography>
              ))}
            </Stack>
          )}
        </Box>
      </Stack>
    </Box>
  );
}