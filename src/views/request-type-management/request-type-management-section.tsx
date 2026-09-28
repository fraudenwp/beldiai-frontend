"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { Controller } from "react-hook-form";

import { useRequestTypes } from "src/hooks/useRequestTypes";
import { useRequestTypeForm } from "src/hooks/useRequestTypeForm";
import { createRequestType, deleteRequestType, updateRequestType } from "src/lib/request-type-mutations";
import type { RequestType, RequestTypeCreate } from "src/schemas/request-type";

type DialogState = { mode: "create" } | { mode: "edit"; type: RequestType } | null;

function TypeDialog({
  state,
  onClose,
  onSaved,
}: {
  state: DialogState;
  onClose: () => void;
  onSaved: () => void;
}) {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useRequestTypeForm(state?.mode === "edit" ? state.type : undefined);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (state === null) return null;

  async function onSubmit(data: RequestTypeCreate) {
    setSubmitError(null);
    const result =
      state!.mode === "create" ? await createRequestType(data) : await updateRequestType(state!.type.id, data);

    if (!result.success) {
      setSubmitError(
        result.error === "name-taken"
          ? "Bu isimde bir tip zaten var."
          : "Kaydedilemedi. Lütfen daha sonra tekrar deneyin.",
      );
      return;
    }
    onSaved();
    onClose();
  }

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{state.mode === "create" ? "Yeni Tip" : "Tipi Düzenle"}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {submitError && <Alert severity="error">{submitError}</Alert>}
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tip adı"
                  required
                  fullWidth
                  error={errors.name !== undefined}
                  helperText={errors.name?.message}
                />
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>İptal</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? "Kaydediliyor…" : "Kaydet"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export function RequestTypeManagementSection() {
  const { requestTypes, error, isLoading, mutate } = useRequestTypes();
  const [dialogState, setDialogState] = useState<DialogState>(null);
  const [deleteTarget, setDeleteTarget] = useState<RequestType | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const success = await deleteRequestType(deleteTarget.id);
    setIsDeleting(false);
    setDeleteTarget(null);
    if (success) void mutate();
  }

  return (
    <Box sx={{ py: { xs: 4, md: 6 } }}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h2">Tip Yönetimi</Typography>
        <Button variant="contained" onClick={() => setDialogState({ mode: "create" })}>
          Yeni Tip
        </Button>
      </Stack>

      {error && <Alert severity="error">Tipler yüklenemedi. Lütfen daha sonra tekrar deneyin.</Alert>}

      {isLoading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {!isLoading && !error && requestTypes && requestTypes.request_types.length === 0 && (
        <Alert severity="info">Henüz hiç tip yok.</Alert>
      )}

      {!isLoading && !error && requestTypes && requestTypes.request_types.length > 0 && (
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Ad</TableCell>
                <TableCell align="right">Aksiyonlar</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {requestTypes.request_types.map((type) => (
                <TableRow key={type.id}>
                  <TableCell>{type.name}</TableCell>
                  <TableCell align="right">
                    <Button size="small" onClick={() => setDialogState({ mode: "edit", type })}>
                      Düzenle
                    </Button>
                    <Button size="small" color="error" onClick={() => setDeleteTarget(type)}>
                      Sil
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <TypeDialog state={dialogState} onClose={() => setDialogState(null)} onSaved={() => void mutate()} />

      <Dialog open={deleteTarget !== null} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>Tipi sil</DialogTitle>
        <DialogContent>
          <Typography>"{deleteTarget?.name}" tipini silmek istediğinize emin misiniz?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Vazgeç</Button>
          <Button color="error" onClick={handleConfirmDelete} disabled={isDeleting}>
            {isDeleting ? "Siliniyor…" : "Sil"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}