"use client";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { useReport } from "src/hooks/useReport";

/**
 * A distribution shown as a simple horizontal-bar list -- no chart library
 * is installed yet, and the issue's own requirement (numbers come from the
 * backend, nothing summed or averaged in the UI) doesn't need one. Each row's
 * bar width is proportional to its own count against the largest count in
 * the list, computed here for layout only -- the number shown next to it is
 * always the backend's own count.
 */
function DistributionCard({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; count: number }[];
}) {
  const maxCount = Math.max(1, ...rows.map((row) => row.count));

  return (
    <Paper variant="outlined" sx={{ p: 3, height: "100%" }}>
      <Typography variant="h3" gutterBottom>
        {title}
      </Typography>
      {rows.length === 0 ? (
        <Typography color="text.secondary">Henüz veri yok.</Typography>
      ) : (
        <Stack spacing={1.5} sx={{ mt: 2 }}>
          {rows.map((row) => (
            <Box key={row.label}>
              <Stack direction="row" sx={{ mb: 0.5, justifyContent: "space-between" }}>
                <Typography variant="body2">{row.label}</Typography>
                <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                  {row.count}
                </Typography>
              </Stack>
              <Box
                sx={{
                  height: 8,
                  borderRadius: 1,
                  bgcolor: "action.hover",
                  overflow: "hidden",
                }}
              >
                <Box
                  sx={{
                    height: "100%",
                    width: `${(row.count / maxCount) * 100}%`,
                    bgcolor: "primary.main",
                  }}
                />
              </Box>
            </Box>
          ))}
        </Stack>
      )}
    </Paper>
  );
}

export function ReportSection() {
  const { report, error, isLoading } = useReport();

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !report) {
    return <Alert severity="error">Rapor yüklenemedi. Lütfen daha sonra tekrar deneyin.</Alert>;
  }

  const departmentRows = report.by_department.map((row) => ({
    label: row.department_name ?? "Atanmamış",
    count: row.count,
  }));
  const categoryRows = report.by_category.map((row) => ({
    label: row.request_category_name ?? "Sınıflandırılmamış",
    count: row.count,
  }));
  const reviewStatusRows = report.by_review_status.map((row) => ({
    label: row.status,
    count: row.count,
  }));
  const resolutionStatusRows = report.by_resolution_status.map((row) => ({
    label: row.status,
    count: row.count,
  }));

  return (
    <Box sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h2" gutterBottom>
        Raporlar
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Toplam talep: {report.total_requests}
      </Typography>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <DistributionCard title="Birime göre dağılım" rows={departmentRows} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <DistributionCard title="Kategoriye göre dağılım" rows={categoryRows} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <DistributionCard title="İnceleme durumuna göre dağılım" rows={reviewStatusRows} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <DistributionCard title="Çözüm durumuna göre dağılım" rows={resolutionStatusRows} />
        </Grid>
      </Grid>
    </Box>
  );
}