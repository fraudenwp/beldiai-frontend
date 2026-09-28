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
import FormControlLabel from "@mui/material/FormControlLabel";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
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
import { useMemo, useState } from "react";
import { Controller } from "react-hook-form";

import { useDepartments } from "src/hooks/useDepartments";
import { useDepartmentStaff } from "src/hooks/useDepartmentStaff";
import { useDepartmentStaffEditForm } from "src/hooks/useDepartmentStaffEditForm";
import { useDepartmentStaffForm } from "src/hooks/useDepartmentStaffForm";
import {
  createDepartmentStaff,
  deleteDepartmentStaff,
  updateDepartmentStaff,
} from "src/lib/department-staff-mutations";
import type {
  DepartmentStaff,
  DepartmentStaffCreate,
  DepartmentStaffUpdate,
} from "src/schemas/department-staff";

type DialogState = { mode: "create" } | { mode: "edit"; staff: DepartmentStaff } | null;

function CreateStaffDialog({
  open,
  departments,
  onClose,
  onSaved,
}: {
  open: boolean;
  departments: { id: string; name: string }[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useDepartmentStaffForm();
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function onSubmit(data: DepartmentStaffCreate) {
    setSubmitError(null);
    const result = await createDepartmentStaff({ ...data, phone: data.phone || null });
    if (!result.success) {
      setSubmitError(
        result.error === "email-taken"
          ? "Bu e-posta adresi zaten kayıtlı."
          : "Kaydedilemedi. Lütfen daha sonra tekrar deneyin.",
      );
      return;
    }
    onSaved();
    onClose();
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Yeni Personel</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {submitError && <Alert severity="error">{submitError}</Alert>}
            <Controller
              name="department_id"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={errors.department_id !== undefined}>
                  <InputLabel>Birim</InputLabel>
                  <Select {...field} label="Birim">
                    {departments.map((department) => (
                      <MenuItem key={department.id} value={department.id}>
                        {department.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="first_name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Ad"
                  required
                  fullWidth
                  error={errors.first_name !== undefined}
                  helperText={errors.first_name?.message}
                />
              )}
            />
            <Controller
              name="last_name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Soyad"
                  required
                  fullWidth
                  error={errors.last_name !== undefined}
                  helperText={errors.last_name?.message}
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
              name="phone"
              control={control}
              render={({ field }) => (
                <TextField {...field} value={field.value ?? ""} label="Telefon" fullWidth />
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

function EditStaffDialog({
  staff,
  departments,
  onClose,
  onSaved,
}: {
  staff: DepartmentStaff;
  departments: { id: string; name: string }[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useDepartmentStaffEditForm(staff);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function onSubmit(data: DepartmentStaffUpdate) {
    setSubmitError(null);
    const result = await updateDepartmentStaff(staff.id, { ...data, phone: data.phone || null });
    if (!result.success) {
      setSubmitError(
        result.error === "email-taken"
          ? "Bu e-posta adresi zaten kayıtlı."
          : "Kaydedilemedi. Lütfen daha sonra tekrar deneyin.",
      );
      return;
    }
    onSaved();
    onClose();
  }

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Personeli Düzenle</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {submitError && <Alert severity="error">{submitError}</Alert>}
            <Controller
              name="department_id"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel>Birim</InputLabel>
                  <Select {...field} value={field.value ?? ""} label="Birim">
                    {departments.map((department) => (
                      <MenuItem key={department.id} value={department.id}>
                        {department.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="first_name"
              control={control}
              render={({ field }) => (
                <TextField {...field} value={field.value ?? ""} label="Ad" required fullWidth />
              )}
            />
            <Controller
              name="last_name"
              control={control}
              render={({ field }) => (
                <TextField {...field} value={field.value ?? ""} label="Soyad" required fullWidth />
              )}
            />
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  value={field.value ?? ""}
                  label="E-posta"
                  type="email"
                  required
                  fullWidth
                  error={errors.email !== undefined}
                  helperText={errors.email?.message}
                />
              )}
            />
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <TextField {...field} value={field.value ?? ""} label="Telefon" fullWidth />
              )}
            />
            <Controller
              name="is_active"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch checked={field.value ?? true} onChange={(e) => field.onChange(e.target.checked)} />
                  }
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

export function DepartmentStaffManagementSection() {
  const { staff, error, isLoading, mutate } = useDepartmentStaff();
  const { departments } = useDepartments();
  const [dialogState, setDialogState] = useState<DialogState>(null);
  const [deleteTarget, setDeleteTarget] = useState<DepartmentStaff | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const departmentNameById = useMemo(() => {
    const map = new Map<string, string>();
    departments?.departments.forEach((department) => map.set(department.id, department.name));
    return map;
  }, [departments]);

  const departmentOptions = departments?.departments.map((d) => ({ id: d.id, name: d.name })) ?? [];

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const success = await deleteDepartmentStaff(deleteTarget.id);
    setIsDeleting(false);
    setDeleteTarget(null);
    if (success) void mutate();
  }

  return (
    <Box sx={{ py: { xs: 4, md: 6 } }}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h2">Personel Yönetimi</Typography>
        <Button variant="contained" onClick={() => setDialogState({ mode: "create" })}>
          Yeni Personel
        </Button>
      </Stack>

      {error && <Alert severity="error">Personel listesi yüklenemedi. Lütfen daha sonra tekrar deneyin.</Alert>}

      {isLoading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {!isLoading && !error && staff && staff.staff.length === 0 && (
        <Alert severity="info">Henüz hiç personel yok.</Alert>
      )}

      {!isLoading && !error && staff && staff.staff.length > 0 && (
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Ad Soyad</TableCell>
                <TableCell>E-posta</TableCell>
                <TableCell>Birim</TableCell>
                <TableCell>Aktif</TableCell>
                <TableCell align="right">Aksiyonlar</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {staff.staff.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    {member.first_name} {member.last_name}
                  </TableCell>
                  <TableCell>{member.email}</TableCell>
                  <TableCell>{departmentNameById.get(member.department_id) ?? "-"}</TableCell>
                  <TableCell>{member.is_active ? "Evet" : "Hayır"}</TableCell>
                  <TableCell align="right">
                    <Button size="small" onClick={() => setDialogState({ mode: "edit", staff: member })}>
                      Düzenle
                    </Button>
                    <Button size="small" color="error" onClick={() => setDeleteTarget(member)}>
                      Sil
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {dialogState?.mode === "create" && (
        <CreateStaffDialog
          open
          departments={departmentOptions}
          onClose={() => setDialogState(null)}
          onSaved={() => void mutate()}
        />
      )}
      {dialogState?.mode === "edit" && (
        <EditStaffDialog
          staff={dialogState.staff}
          departments={departmentOptions}
          onClose={() => setDialogState(null)}
          onSaved={() => void mutate()}
        />
      )}

      <Dialog open={deleteTarget !== null} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>Personeli sil</DialogTitle>
        <DialogContent>
          <Typography>
            “{deleteTarget?.first_name} {deleteTarget?.last_name}” adlı personeli silmek istediğinize emin misiniz?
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