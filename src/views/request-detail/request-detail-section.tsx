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
import { useMemo, useState } from "react";

import { useDepartments } from "src/hooks/useDepartments";
import { useRequestById } from "src/hooks/useRequests";
import { useRequestHistory } from "src/hooks/useRequestHistory";
import { formatDateTime } from "src/lib/format-date";
import { updateRequest, type UpdateRequestPayload } from "src/lib/request-mutations";
import { requestSchema } from "src/schemas/request";
import type { CombinedHistory } from "src/schemas/request-history";
import { useAuthStore } from "src/store/authStore";

const REVIEW_STATUS_OPTIONS = requestSchema.shape.review_status.options;
const RESOLUTION_STATUS_OPTIONS = requestSchema.shape.resolution_status.options;

type RequestDetailSectionProps = {
  requestId: string;
  backHref: string;
};

type TimelineEntry = {
  id: string;
  createdAt: string;
  label: string;
};

/**
 * Flattens the three history tracks into one list, newest first, so the
 * operator reads a single timeline instead of three separate groups.
 */
function buildTimeline(history: CombinedHistory, departmentNameById: Map<string, string>): TimelineEntry[] {
  const entries: TimelineEntry[] = [
    ...history.review_status_histories.map((entry) => ({
      id: entry.id,
      createdAt: entry.created_at,
      label: `İnceleme durumu: ${entry.status}`,
    })),
    ...history.resolution_status_histories.map((entry) => ({
      id: entry.id,
      createdAt: entry.created_at,
      label: `Çözüm durumu: ${entry.status}`,
    })),
    ...history.department_assignment_histories.map((entry) => ({
      id: entry.id,
      createdAt: entry.created_at,
      label: `Birim: ${departmentNameById.get(entry.department_id) ?? "bilinmeyen birim"}`,
    })),
  ];
  return entries.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function RequestDetailSection({ requestId, backHref }: RequestDetailSectionProps) {
  const role = useAuthStore((state) => state.user?.role);
  const { request, error, isLoading, mutate: mutateRequest } = useRequestById(requestId);
  const { history, error: historyError, mutate: mutateHistory } = useRequestHistory(requestId);
  const { departments } = useDepartments();

  const [pendingField, setPendingField] = useState<keyof UpdateRequestPayload | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [movedOutOfScope, setMovedOutOfScope] = useState(false);

  const departmentNameById = useMemo(() => {
    const map = new Map<string, string>();
    departments?.departments.forEach((department) => map.set(department.id, department.name));
    return map;
  }, [departments]);

  async function applyUpdate(payload: UpdateRequestPayload, field: keyof UpdateRequestPayload) {
    setActionError(null);
    setPendingField(field);
    const result = await updateRequest(requestId, payload);
    setPendingField(null);

    if (!result.success) {
      setActionError("Güncelleme yapılamadı. Lütfen daha sonra tekrar deneyin.");
      return;
    }

    // Staff only see their own department's requests, so moving one to
    // another department (or unassigning it) takes it out of their reach:
    // the backend answers 404 for it from now on. Refetching would only
    // turn into an error screen, so say what happened instead.
    if (field === "department_id" && role === "staff") {
      setMovedOutOfScope(true);
      return;
    }

    await mutateRequest(result.request, { revalidate: false });
    await mutateHistory();
  }

  function handleReviewStatusChange(value: string) {
    const status = REVIEW_STATUS_OPTIONS.find((option) => option === value);
    if (!request || !status || status === request.review_status) return;
    void applyUpdate({ review_status: status }, "review_status");
  }

  function handleResolutionStatusChange(value: string) {
    const status = RESOLUTION_STATUS_OPTIONS.find((option) => option === value);
    if (!request || !status || status === request.resolution_status) return;
    void applyUpdate({ resolution_status: status }, "resolution_status");
  }

  function handleDepartmentChange(value: string) {
    // The "Atanmamış" option's value is "" (a Select needs a string), but the
    // backend clears the assignment with null -- "" is not a department id
    // and is rejected with 422.
    const departmentId = value === "" ? null : value;
    if (!request || departmentId === request.department_id) return;
    void applyUpdate({ department_id: departmentId }, "department_id");
  }

  if (movedOutOfScope) {
    return (
      <Box sx={{ py: { xs: 4, md: 6 } }}>
        <Alert severity="success" sx={{ mb: 3 }}>
          Talep biriminizden çıkarıldı; artık listenizde görünmeyecek.
        </Alert>
        <Typography variant="body2" component={NextLink} href={backHref}>
          ← Listeye dön
        </Typography>
      </Box>
    );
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

  const departmentName = request.department_id ? departmentNameById.get(request.department_id) : null;
  const timeline = history ? buildTimeline(history, departmentNameById) : null;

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
          {historyError && <Alert severity="error">Geçmiş yüklenemedi.</Alert>}
          {!history && !historyError && <CircularProgress size={20} />}
          {timeline && timeline.length === 0 && (
            <Typography color="text.secondary">Henüz bir değişiklik kaydı yok.</Typography>
          )}
          {timeline && timeline.length > 0 && (
            <Stack spacing={1}>
              {timeline.map((entry) => (
                <Typography key={entry.id} variant="body2">
                  {formatDateTime(entry.createdAt)} — {entry.label}
                </Typography>
              ))}
            </Stack>
          )}
        </Box>
      </Stack>
    </Box>
  );
}
