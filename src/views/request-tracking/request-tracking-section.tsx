"use client";

import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import axios from "axios";
import { useEffect, useState } from "react";

import { useRequestFiles } from "src/hooks/useRequestFiles";
import { useRequest } from "src/hooks/useRequests";
import { endpoints } from "src/lib/axios";

type RequestTrackingSectionProps = {
  trackingCode: string;
};

const DATE_FORMATTER = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "long",
  timeStyle: "short",
});

// NEXT_PUBLIC_ so the browser can read it too; mirrors src/lib/axios.ts's
// baseURL -- the download link is a plain <a href>, not an api.get() call,
// so it needs the absolute URL rather than just the endpoint path.
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// The download endpoint answers with Content-Disposition: attachment, which
// browsers can honor even inside an <img> tag and leave the thumbnail blank.
// Fetching the bytes ourselves and handing the <img> a blob URL sidesteps
// that -- the outer <a href> below still points at the endpoint directly, so
// a click still gets the normal attachment/download behavior.
function ImageAttachmentThumbnail({ src, alt }: { src: string; alt: string }) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    fetch(src)
      .then((response) => response.blob())
      .then((blob) => {
        if (!cancelled) {
          objectUrl = URL.createObjectURL(blob);
          setBlobUrl(objectUrl);
        }
      })
      .catch(() => {
        // Thumbnail fetch failed; the icon fallback below covers this case.
      });

    return () => {
      cancelled = true;
      if (objectUrl !== null) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [src]);

  if (blobUrl === null) {
    return <Box sx={{ width: 64, height: 64, borderRadius: 1, bgcolor: "action.hover" }} />;
  }

  return (
    <Box
      component="img"
      src={blobUrl}
      alt={alt}
      sx={{ width: 64, height: 64, borderRadius: 1, objectFit: "cover" }}
    />
  );
}

/**
 * Client component: it owns the fetch and copy-to-clipboard state. The
 * composition root around it stays a server component, so only this
 * subtree ships to the browser.
 */
export function RequestTrackingSection({ trackingCode }: RequestTrackingSectionProps) {
  // Accept a code typed in lowercase or with stray whitespace, same as the
  // homepage's TrackRequestSection does before it navigates here.
  const normalizedCode = trackingCode.trim().toUpperCase();
  const { request, error, isLoading } = useRequest(normalizedCode);
  // A null key while request hasn't loaded yet tells useRequestFiles to
  // skip the fetch entirely, same as useRequest does for a null tracking code.
  const { files } = useRequestFiles(request?.tracking_code ?? null);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(normalizedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access denied or unavailable; nothing to recover here.
    }
  }

  if (isLoading) {
    return (
      <Box component="section" sx={{ py: { xs: 8, md: 12 } }}>
        <Container
          maxWidth="sm"
          sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 240 }}
        >
          <CircularProgress aria-label="Talep yükleniyor" />
        </Container>
      </Box>
    );
  }

  if (error !== undefined) {
    const notFound = axios.isAxiosError(error) && error.response?.status === 404;

    return (
      <Box component="section" sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="sm">
          <Typography variant="h2" align="center" gutterBottom>
            {notFound ? "Talep bulunamadı" : "Bir şeyler ters gitti"}
          </Typography>
          <Typography variant="body2" align="center" color="text.secondary">
            {notFound
              ? `"${normalizedCode}" koduyla eşleşen bir talep bulamadık. Kodu kontrol edip tekrar deneyin.`
              : "Talebiniz şu anda görüntülenemiyor. Lütfen daha sonra tekrar deneyin."}
          </Typography>
        </Container>
      </Box>
    );
  }

  if (request === undefined) {
    return null;
  }

  return (
    <Box component="section" sx={{ py: { xs: 8, md: 12 } }}>
      <Container maxWidth="sm">
        <Typography variant="h2" align="center" gutterBottom>
          Talebiniz alındı
        </Typography>

        <Card variant="outlined" sx={{ mt: 4 }}>
          <CardContent>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Takip kodu
            </Typography>
            <Stack direction="row" spacing={2} sx={{ mb: 2, alignItems: "center" }}>
              <Typography variant="h3" sx={{ fontFamily: "monospace", letterSpacing: 1 }}>
                {request.tracking_code}
              </Typography>
              <Button size="small" variant="outlined" onClick={handleCopy}>
                {copied ? "Kopyalandı" : "Kopyala"}
              </Button>
            </Stack>
            <Alert severity="warning" sx={{ mb: 3 }}>
              Bu kodu kaybetmeyin: talebinizi tekrar sorgulamanın tek yolu bu koddur.
            </Alert>

            <Divider sx={{ my: 2 }} />

            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
              <Chip label={`İnceleme: ${request.review_status}`} />
              <Chip label={`Çözüm: ${request.resolution_status}`} />
            </Stack>

            <Typography variant="body2" color="text.secondary" gutterBottom>
              Açıklama
            </Typography>
            <Typography variant="body1" sx={{ mb: 2, whiteSpace: "pre-wrap" }}>
              {request.description}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Açılış tarihi: {DATE_FORMATTER.format(new Date(request.created_at))}
            </Typography>

            {files !== undefined && (
              <>
                <Divider sx={{ my: 2 }} />

                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Ekli dosyalar
                </Typography>

                {files.length > 0 ? (
                  <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap" }}>
                    {files.map((file) => {
                      const href = `${API_BASE_URL}${endpoints.request.downloadFileByTrackingCode(request.tracking_code, file.id)}`;
                      const isImage = file.file_type.startsWith("image/");

                      return (
                        <Box
                          key={file.id}
                          component="a"
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            width: 88,
                            textDecoration: "none",
                          }}
                        >
                          {isImage ? (
                            <ImageAttachmentThumbnail src={href} alt={file.original_filename} />
                          ) : file.file_type === "application/pdf" ? (
                            <PictureAsPdfOutlinedIcon sx={{ width: 64, height: 64 }} color="action" />
                          ) : (
                            <VideocamOutlinedIcon sx={{ width: 64, height: 64 }} color="action" />
                          )}

                          <Typography
                            variant="caption"
                            color="text.secondary"
                            noWrap
                            title={file.original_filename}
                            sx={{ maxWidth: "100%" }}
                          >
                            {file.original_filename}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Stack>
                ) : (
                  // A neutral line rather than nothing: leaving the "Ekli
                  // dosyalar" title dangling with no content below it would
                  // read like the section failed to render, not like it
                  // loaded and found no attachments.
                  <Typography variant="body2" color="text.secondary">
                    Henüz dosya eklenmedi
                  </Typography>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
