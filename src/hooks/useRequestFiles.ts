"use client";

import useSWR from "swr";

import { api, endpoints } from "src/lib/axios";
import { requestFileListSchema } from "src/schemas/request-file";

// Responses are validated on the way in, so a backend change surfaces here
// rather than as a render-time crash deeper in the tree.

export function useRequestFiles(trackingCode: string | null) {
  // A null key tells SWR to skip the request entirely
  const key =
    trackingCode === null ? null : endpoints.request.listFilesByTrackingCode(trackingCode);

  const { data, error, isLoading, mutate } = useSWR(key, async (url: string) => {
    const response = await api.get(url);
    return requestFileListSchema.parse(response.data);
  });

  return { files: data, error, isLoading, mutate };
}
