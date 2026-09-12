"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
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
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { useDepartments } from "src/hooks/useDepartments";
import { useRequestCategories } from "src/hooks/useRequestCategories";
import { useRequests } from "src/hooks/useRequests";
import { useRequestTypes } from "src/hooks/useRequestTypes";

const PAGE_SIZE = 20;

const REVIEW_STATUS_OPTIONS = ["onay bekliyor", "onaylandı", "onaylanmadı"] as const;
const RESOLUTION_STATUS_OPTIONS = ["devam ediyor", "çözüldü", "çözülemedi"] as const;

type RequestListSectionProps = {
  basePath: string;
  showDepartmentFilter?: boolean;
};

/**
 * Shared list body for both /personel/taleplerim and /yonetici/talepler --
 * the two routes differ only in role restriction (handled by the view
 * wrapper) and whether the department filter makes sense (staff are already
 * scoped to their own department server-side, so offering that filter to
 * them would only ever produce empty results).
 *
 * All filters and the current page live in the URL (search params), so a
 * reload or a shared link reproduces the same list -- per the issue's own
 * requirement.
 */
export function RequestListSection({ basePath, showDepartmentFilter = false }: RequestListSectionProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const page = Number(searchParams.get("page") ?? "1");
  const departmentId = searchParams.get("department_id") ?? "";
  const categoryId = searchParams.get("request_category_id") ?? "";
  const typeId = searchParams.get("request_type_id") ?? "";
  const reviewStatus = searchParams.get("review_status") ?? "";
  const resolutionStatus = searchParams.get("resolution_status") ?? "";

  const hasActiveFilters = Boolean(
    departmentId || categoryId || typeId || reviewStatus || resolutionStatus,
  );

  const { departments } = useDepartments();
  const { requestCategories } = useRequestCategories();
  const { requestTypes } = useRequestTypes();

  const departmentNameById = useMemo(() => {
    const map = new Map<string, string>();
    departments?.departments.forEach((department) => map.set(department.id, department.name));
    return map;
  }, [departments]);

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    requestCategories?.request_categories.forEach((category) => map.set(category.id, category.name));
    return map;
  }, [requestCategories]);

  const typeNameById = useMemo(() => {
    const map = new Map<string, string>();
    requestTypes?.request_types.forEach((type) => map.set(type.id, type.name));
    return map;
  }, [requestTypes]);

  const { requests, error, isLoading } = useRequests({
    skip: (page - 1) * PAGE_SIZE,
    limit: PAGE_SIZE,
    department_id: departmentId || undefined,
    request_category_id: categoryId || undefined,
    request_type_id: typeId || undefined,
    review_status: reviewStatus || undefined,
    resolution_status: resolutionStatus || undefined,
  });

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1"); // any filter change resets to the first page
    router.replace(`${basePath}?${params}`, { scroll: false });
  }

  function handlePageChange(_event: unknown, newPage: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(newPage + 1));
    router.replace(`${basePath}?${params}`, { scroll: false });
  }

  return (
    <Box sx={{ py: { xs: 4, md: 6 } }}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx = {{ mb: 3, flexWrap: "wrap" }}>
        {showDepartmentFilter && (
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Birim</InputLabel>
            <Select
              label="Birim"
              value={departmentId}
              onChange={(event) => updateParam("department_id", event.target.value)}
            >
              <MenuItem value="">Tümü</MenuItem>
              {departments?.departments.map((department) => (
                <MenuItem key={department.id} value={department.id}>
                  {department.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Kategori</InputLabel>
          <Select
            label="Kategori"
            value={categoryId}
            onChange={(event) => updateParam("request_category_id", event.target.value)}
          >
            <MenuItem value="">Tümü</MenuItem>
            {requestCategories?.request_categories.map((category) => (
              <MenuItem key={category.id} value={category.id}>
                {category.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Tip</InputLabel>
          <Select
            label="Tip"
            value={typeId}
            onChange={(event) => updateParam("request_type_id", event.target.value)}
          >
            <MenuItem value="">Tümü</MenuItem>
            {requestTypes?.request_types.map((type) => (
              <MenuItem key={type.id} value={type.id}>
                {type.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>İnceleme durumu</InputLabel>
          <Select
            label="İnceleme durumu"
            value={reviewStatus}
            onChange={(event) => updateParam("review_status", event.target.value)}
          >
            <MenuItem value="">Tümü</MenuItem>
            {REVIEW_STATUS_OPTIONS.map((status) => (
              <MenuItem key={status} value={status}>
                {status}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Çözüm durumu</InputLabel>
          <Select
            label="Çözüm durumu"
            value={resolutionStatus}
            onChange={(event) => updateParam("resolution_status", event.target.value)}
          >
            <MenuItem value="">Tümü</MenuItem>
            {RESOLUTION_STATUS_OPTIONS.map((status) => (
              <MenuItem key={status} value={status}>
                {status}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      {error && <Alert severity="error">Talepler yüklenemedi. Lütfen daha sonra tekrar deneyin.</Alert>}

      {isLoading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {!isLoading && !error && requests && requests.total === 0 && (
        <Alert severity="info">
          {hasActiveFilters
            ? "Filtrelerinize uygun talep bulunamadı."
            : "Henüz hiç talep yok."}
        </Alert>
      )}

      {!isLoading && !error && requests && requests.total > 0 && (
        <>
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Takip kodu</TableCell>
                  <TableCell>Açıklama</TableCell>
                  <TableCell>Birim</TableCell>
                  <TableCell>Kategori</TableCell>
                  <TableCell>İnceleme</TableCell>
                  <TableCell>Çözüm</TableCell>
                  <TableCell>Oluşturulma</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {requests.requests.map((request) => (
                  <TableRow
                    key={request.id}
                    hover
                    onClick={() => router.push(`${basePath}/${request.id}`)}
                    sx={{ cursor: "pointer" }}
                  >
                    <TableCell>{request.tracking_code}</TableCell>
                    <TableCell sx={{ maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {request.description}
                    </TableCell>
                    <TableCell>
                      {request.department_id ? departmentNameById.get(request.department_id) ?? "-" : "-"}
                    </TableCell>
                    <TableCell>
                      {request.request_category_id
                        ? categoryNameById.get(request.request_category_id) ?? "-"
                        : "-"}
                    </TableCell>
                    <TableCell>{request.review_status}</TableCell>
                    <TableCell>{request.resolution_status}</TableCell>
                    <TableCell>{new Date(request.created_at).toLocaleDateString("tr-TR")}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={requests.total}
            page={page - 1}
            onPageChange={handlePageChange}
            rowsPerPage={PAGE_SIZE}
            rowsPerPageOptions={[PAGE_SIZE]}
            labelRowsPerPage="Sayfa başına"
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} / ${count}`}
          />
        </>
      )}
    </Box>
  );
}