"use client";

import CloseIcon from "@mui/icons-material/Close";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ChangeEvent } from "react";
import { useEffect, useMemo, useRef } from "react";

type RequestFilePickerProps = {
  files: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
};

// Kept in sync with the backend's allow-list for request attachments.
const ACCEPTED_FILE_TYPES = "image/jpeg,image/png,image/webp,video/mp4,video/quicktime,application/pdf";

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Client component: it owns the hidden file input and the object URLs used
 * for image thumbnails. The parent (request-form-section.tsx) owns the
 * actual `files` array so it can be included in the form submission.
 */
export function RequestFilePicker({ files, onChange, disabled = false }: RequestFilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Derived from `files`, not stored in state: the previous version built
  // this map in an effect and setState'd it, which re-renders every time the
  // file list changes for a value that was never anything but a function of
  // it. The effect below only cleans up, revoking exactly the URLs this
  // memo created (it closes over the same map), so no URL can leak.
  const previewUrls = useMemo(() => {
    const next = new Map<File, string>();
    for (const file of files) {
      if (file.type.startsWith("image/")) {
        next.set(file, URL.createObjectURL(file));
      }
    }
    return next;
  }, [files]);

  useEffect(
    () => () => {
      for (const url of previewUrls.values()) {
        URL.revokeObjectURL(url);
      }
    },
    [previewUrls],
  );

  function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files;
    if (selected !== null && selected.length > 0) {
      onChange([...files, ...Array.from(selected)]);
    }
    // Reset so selecting the same file again still fires onChange
    event.target.value = "";
  }

  function handleRemove(index: number) {
    onChange(files.filter((_, i) => i !== index));
  }

  return (
    <Box>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_FILE_TYPES}
        onChange={handleFileSelect}
        disabled={disabled}
        style={{ display: "none" }}
      />
      <Button variant="outlined" disabled={disabled} onClick={() => inputRef.current?.click()}>
        Dosya ekle
      </Button>

      {files.length > 0 && (
        <Stack spacing={1} sx={{ mt: 2 }} aria-live="polite" aria-atomic="false">
          {files.map((file, index) => (
            <Stack
              key={`${file.name}-${file.lastModified}-${index}`}
              direction="row"
              spacing={2}
              sx={{ alignItems: "center", border: "1px solid", borderColor: "divider", borderRadius: 1, p: 1 }}
            >
              {file.type.startsWith("image/") ? (
                <Box
                  component="img"
                  src={previewUrls.get(file)}
                  alt={file.name}
                  sx={{ width: 48, height: 48, borderRadius: 1, objectFit: "cover", flexShrink: 0 }}
                />
              ) : file.type === "application/pdf" ? (
                <PictureAsPdfOutlinedIcon sx={{ width: 48, height: 48, flexShrink: 0 }} color="action" />
              ) : (
                <VideocamOutlinedIcon sx={{ width: 48, height: 48, flexShrink: 0 }} color="action" />
              )}

              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant="body2" noWrap title={file.name}>
                  {file.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatFileSize(file.size)}
                </Typography>
              </Box>

              <IconButton
                size="small"
                disabled={disabled}
                onClick={() => handleRemove(index)}
                aria-label={`${file.name} dosyasını kaldır`}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Stack>
          ))}
        </Stack>
      )}
    </Box>
  );
}
