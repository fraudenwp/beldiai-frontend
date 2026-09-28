"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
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

import { useDepartmentForm } from "src/hooks/useDepartmentForm";
import { useDepartments } from "src/hooks/useDepartments";
import { createDepartment, deleteDepartment, updateDepartment } from "src/lib/department-mutations";
import type { Department, DepartmentCreate } from "src/schemas/department";

type DialogState = { mode: "create" } | { mode: "edit"; department: Department } | null;

function DepartmentDialog({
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
  } = useDepartmentForm(state?.mode === "edit" ? state.department : undefined);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (state === null) return null;

  async function onSubmit(data: DepartmentCreate) {
    setSubmitError(null);
    const payload = { ...data, description: data.description || null };
    const result =
      state!.mode === "create"
        ? await createDepartment(payload)
        : await updateDepartment(state!.department.id, payload);

    if (!result.success) {
      setSubmitError(
        result.error === "name-taken"
          ? "Bu isimde bir birim zaten var."
          : "Kaydedilemedi. Lütfen daha sonra tekrar deneyin.",
      );
      return;
    }
    onSaved();
    onClose();
  }

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{state.mode === "create" ? "Yeni Birim" : "Birimi Düzenle"}</DialogTitle>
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
                  label="Birim adı"
                  required
                  fullWidth
                  error={errors.name !== undefined}
                  helperText={errors.name?.message}
                />
              )}
            />
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  value={field.value ?? ""}
                  label="Açıklama"
                  multiline
                  minRows={2}
                  fullWidth
                  error={errors.description !== undefined}
                  helperText={errors.description?.message}
                />
              )}
            />
            <Controller
              name="is_active"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                  label="Aktif"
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

export function DepartmentManagementSection() {
  const { departments, error, isLoading, mutate } = useDepartments();
  const [dialogState, setDialogState] = useState<DialogState>(null);
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const success = await deleteDepartment(deleteTarget.id);
    setIsDeleting(false);
    setDeleteTarget(null);
    if (success) void mutate();
  }

  return (
    <Box sx={{ py: { xs: 4, md: 6 } }}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h2">Birim Yönetimi</Typography>
        <Button variant="contained" onClick={() => setDialogState({ mode: "create" })}>
          Yeni Birim
        </Button>
      </Stack>

      {error && <Alert severity="error">Birimler yüklenemedi. Lütfen daha sonra tekrar deneyin.</Alert>}

      {isLoading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {!isLoading && !error && departments && departments.departments.length === 0 && (
        <Alert severity="info">Henüz hiç birim yok.</Alert>
      )}

      {!isLoading && !error && departments && departments.departments.length > 0 && (
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Ad</TableCell>
                <TableCell>Açıklama</TableCell>
                <TableCell>Aktif</TableCell>
                <TableCell align="right">Aksiyonlar</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {departments.departments.map((department) => (
                <TableRow key={department.id}>
                  <TableCell>{department.name}</TableCell>
                  <TableCell>{department.description ?? "-"}</TableCell>
                  <TableCell>{department.is_active ? "Evet" : "Hayır"}</TableCell>
                  <TableCell align="right">
                    <Button size="small" onClick={() => setDialogState({ mode: "edit", department })}>
                      Düzenle
                    </Button>
                    <Button size="small" color="error" onClick={() => setDeleteTarget(department)}>
                      Sil
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <DepartmentDialog state={dialogState} onClose={() => setDialogState(null)} onSaved={() => void mutate()} />

      <Dialog open={deleteTarget !== null} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>Birimi sil</DialogTitle>
        <DialogContent>
          <Typography>
            “{deleteTarget?.name}” birimini silmek istediğinize emin misiniz?
          </Typography>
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