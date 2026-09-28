"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useMemo, useState } from "react";
import { Controller } from "react-hook-form";

import { useDepartments } from "src/hooks/useDepartments";
import { useRequestCategories } from "src/hooks/useRequestCategories";
import { useRequestCategoryForm } from "src/hooks/useRequestCategoryForm";
import {
  createRequestCategory,
  deleteRequestCategory,
  updateRequestCategory,
} from "src/lib/request-category-mutations";
import type { RequestCategory, RequestCategoryCreate } from "src/schemas/request-category";

const PRIORITY_OPTIONS = [2, 3, 4, 5] as const;

type DialogState = { mode: "create" } | { mode: "edit"; category: RequestCategory } | null;

function CategoryDialog({
  state,
  onClose,
  onSaved,
}: {
  state: DialogState;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { departments } = useDepartments();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useRequestCategoryForm(state?.mode === "edit" ? state.category : undefined);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (state === null) return null;

  async function onSubmit(data: RequestCategoryCreate) {
    setSubmitError(null);
    const result =
      state!.mode === "create"
        ? await createRequestCategory(data)
        : await updateRequestCategory(state!.category.id, data);

    if (!result.success) {
      setSubmitError(
        result.error === "name-taken"
          ? "Bu isimde bir kategori zaten var."
          : "Kaydedilemedi. Lütfen daha sonra tekrar deneyin.",
      );
      return;
    }
    onSaved();
    onClose();
  }

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{state.mode === "create" ? "Yeni Kategori" : "Kategoriyi Düzenle"}</DialogTitle>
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
                  label="Kategori adı"
                  required
                  fullWidth
                  error={errors.name !== undefined}
                  helperText={errors.name?.message}
                />
              )}
            />
            <Controller
              name="default_department_id"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel>Varsayılan birim</InputLabel>
                  <Select {...field} value={field.value ?? ""} label="Varsayılan birim">
                    <MenuItem value="">Yok</MenuItem>
                    {departments?.departments.map((department) => (
                      <MenuItem key={department.id} value={department.id}>
                        {department.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="default_priority"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel>Varsayılan öncelik</InputLabel>
                  <Select
                    {...field}
                    value={field.value === null || field.value === undefined ? "" : String(field.value)}
                    label="Varsayılan öncelik"
                    onChange={(e: { target: { value: string } }) =>
                        field.onChange(e.target.value === "" ? null : Number(e.target.value))
                    }
                  >
                    <MenuItem value="">Yok</MenuItem>
                    {PRIORITY_OPTIONS.map((level) => (
                      <MenuItem key={level} value={String(level)}>
                        {level}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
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

export function RequestCategoryManagementSection() {
  const { requestCategories, error, isLoading, mutate } = useRequestCategories();
  const { departments } = useDepartments();
  const [dialogState, setDialogState] = useState<DialogState>(null);
  const [deleteTarget, setDeleteTarget] = useState<RequestCategory | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const departmentNameById = useMemo(() => {
    const map = new Map<string, string>();
    departments?.departments.forEach((department) => map.set(department.id, department.name));
    return map;
  }, [departments]);

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const success = await deleteRequestCategory(deleteTarget.id);
    setIsDeleting(false);
    setDeleteTarget(null);
    if (success) void mutate();
  }

  return (
    <Box sx={{ py: { xs: 4, md: 6 } }}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h2">Kategori Yönetimi</Typography>
        <Button variant="contained" onClick={() => setDialogState({ mode: "create" })}>
          Yeni Kategori
        </Button>
      </Stack>

      {error && <Alert severity="error">Kategoriler yüklenemedi. Lütfen daha sonra tekrar deneyin.</Alert>}

      {isLoading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {!isLoading && !error && requestCategories && requestCategories.request_categories.length === 0 && (
        <Alert severity="info">Henüz hiç kategori yok.</Alert>
      )}

      {!isLoading && !error && requestCategories && requestCategories.request_categories.length > 0 && (
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Ad</TableCell>
                <TableCell>Varsayılan birim</TableCell>
                <TableCell>Varsayılan öncelik</TableCell>
                <TableCell align="right">Aksiyonlar</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {requestCategories.request_categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell>{category.name}</TableCell>
                  <TableCell>
                    {category.default_department_id
                      ? departmentNameById.get(category.default_department_id) ?? "-"
                      : "-"}
                  </TableCell>
                  <TableCell>{category.default_priority ?? "-"}</TableCell>
                  <TableCell align="right">
                    <Button size="small" onClick={() => setDialogState({ mode: "edit", category })}>
                      Düzenle
                    </Button>
                    <Button size="small" color="error" onClick={() => setDeleteTarget(category)}>
                      Sil
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <CategoryDialog state={dialogState} onClose={() => setDialogState(null)} onSaved={() => void mutate()} />

      <Dialog open={deleteTarget !== null} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>Kategoriyi sil</DialogTitle>
        <DialogContent>
          <Typography>“{deleteTarget?.name}” kategorisini silmek istediğinize emin misiniz?</Typography>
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