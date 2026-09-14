import { z } from "zod";

// Mirrors the backend's RequestFileResponse; the type in src/types/request-file.ts
// is inferred from this.

export const requestFileSchema = z.object({
  // The backend generates UUIDv7 keys, so the version is worth asserting
  id: z.uuidv7(),
  request_id: z.string(),
  file_type: z.string(),
  file_path: z.string(),
  original_filename: z.string(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }).nullable(),
});

// GET .../files returns a bare array, unlike GET /request/ which wraps its
// results in an envelope.
export const requestFileListSchema = z.array(requestFileSchema);

export type RequestFile = z.infer<typeof requestFileSchema>;
export type RequestFileList = z.infer<typeof requestFileListSchema>;
