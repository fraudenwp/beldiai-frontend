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

/**
 * Daily request counts as a simple bar-per-day strip. The backend already
 * returns one entry per day in the requested window, zero-filled -- this
 * never invents or skips a day itself, it just draws what it was given.
 */
function TimeSeriesCard({ rows }: { rows: { day: string; count: number }[] }) {
  const maxCount = Math.max(1, ...rows.map((row) => row.count));

  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Typography variant="h3" gutterBottom>
        Zaman içinde talep sayısı
      </Typography>
      {rows.length === 0 ? (
        <Typography color="text.secondary">Henüz veri yok.</Typography>
      ) : (
        <Box
          sx={{
            mt: 2,
            display: "flex",
            alignItems: "flex-end",
            gap: 0.5,
            height: 160,
            overflowX: "auto",
          }}
        >
          {rows.map((row) => (
            <Box
              key={row.day}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                minWidth: 28,
              }}
              title={`${row.day}: ${row.count}`}
            >
              <Box
                sx={{
                  width: 16,
                  height: `${Math.max(4, (row.count / maxCount) * 120)}px`,
                  bgcolor: "primary.main",
                  borderRadius: 0.5,
                }}
              />
              <Typography
                variant="caption"
                sx={{ mt: 0.5, whiteSpace: "nowrap", transform: "rotate(-45deg)", transformOrigin: "top left" }}
              >
                {row.day.slice(5)}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
    </Paper>
  );
}

function AverageResolutionCard({ hours }: { hours: number | null }) {
  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Typography variant="h3" gutterBottom>
        Ortalama çözüm süresi
      </Typography>
      {hours === null ? (
        <Typography color="text.secondary">Henüz veri yok.</Typography>
      ) : (
        <Typography variant="h1">{hours.toLocaleString("tr-TR")} saat</Typography>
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
        <Grid size={{ xs: 12, md: 8 }}>
          <TimeSeriesCard rows={report.requests_over_time} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <AverageResolutionCard hours={report.average_resolution_hours} />
        </Grid>
      </Grid>
    </Box>
  );
}