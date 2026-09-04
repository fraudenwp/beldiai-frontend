"use server";

// Server actions for the request file endpoints.

import axios from "axios";

import { api, endpoints } from "src/lib/axios";
import { requestFileSchema } from "src/schemas/request-file";
import type { RequestFile } from "src/types/request-file";

type UploadFileError = "file-type-not-allowed" | "file-too-large" | "request-not-found" | "unknown";

type UploadFileOutcome =
  | { success: true; file: RequestFile }
  | { success: false; fileName: string; error: UploadFileError };

export type UploadRequestFilesResult = {
  succeeded: RequestFile[];
  failed: { fileName: string; error: UploadFileError }[];
};

// Axios errors don't survive the server action -> client boundary (Next.js
// collapses them to a generic message + digest), so the failure has to be
// classified here and handed back as plain, serializable data.
async function uploadSingleFile(trackingCode: string, file: File): Promise<UploadFileOutcome> {
  try {
    const formData = new FormData();
    formData.append("upload", file);
    const response = await api.post(
      endpoints.request.uploadFileByTrackingCode(trackingCode),
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return { success: true, file: requestFileSchema.parse(response.data) };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const detail = error.response?.data?.detail;
      if (
        detail === "file-type-not-allowed" ||
        detail === "file-too-large" ||
        detail === "request-not-found"
      ) {
        return { success: false, fileName: file.name, error: detail };
      }
    }
    return { success: false, fileName: file.name, error: "unknown" };
  }
}

/**
 * Uploads each file independently via Promise.allSettled: one rejected or
 * invalid file must not stop the others from succeeding, and the caller
 * gets back exactly which files landed and which didn't (and why).
 */
export async function uploadRequestFiles(
  trackingCode: string,
  files: File[],
): Promise<UploadRequestFilesResult> {
  const outcomes = await Promise.allSettled(
    files.map((file) => uploadSingleFile(trackingCode, file)),
  );

  const succeeded: RequestFile[] = [];
  const failed: { fileName: string; error: UploadFileError }[] = [];

  for (const [index, outcome] of outcomes.entries()) {
    if (outcome.status === "fulfilled") {
      if (outcome.value.success) {
        succeeded.push(outcome.value.file);
      } else {
        failed.push({ fileName: outcome.value.fileName, error: outcome.value.error });
      }
    } else {
      // uploadSingleFile has its own unconditional catch and should never
      // actually reject -- this branch exists so a promise that somehow
      // does reject still surfaces as a named failure instead of silently
      // disappearing from both succeeded and failed.
      failed.push({ fileName: files[index].name, error: "unknown" });
    }
  }

  return { succeeded, failed };
}
