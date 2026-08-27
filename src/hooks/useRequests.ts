"use client";

import useSWR from "swr";

import { api, endpoints } from "src/lib/axios";
import { requestListSchema, requestSchema } from "src/schemas/request";
import type { RequestListParams } from "src/types/request";

// Responses are validated on the way in, so a backend change surfaces here
// rather than as a render-time crash deeper in the tree.

export function useRequests({ skip = 0, limit = 100 }: RequestListParams = {}) {
  const query = new URLSearchParams({
    skip: String(skip),
    limit: String(limit),
  });
  const key = `${endpoints.request.list}?${query}`;

  const { data, error, isLoading, mutate } = useSWR(key, async (url: string) => {
    const response = await api.get(url);
    return requestListSchema.parse(response.data);
  });

  return { requests: data, error, isLoading, mutate };
}

export function useRequest(trackingCode: string | null) {
  // A null key tells SWR to skip the request entirely
  const key = trackingCode === null ? null : endpoints.request.getByTrackingCode(trackingCode);

  const { data, error, isLoading, mutate } = useSWR(key, async (url: string) => {
    const response = await api.get(url);
    return requestSchema.parse(response.data);
  });

  return { request: data, error, isLoading, mutate };
}
