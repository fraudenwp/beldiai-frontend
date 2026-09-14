"use client";

import useSWR from "swr";

import { api, endpoints } from "src/lib/axios";
import { combinedHistorySchema } from "src/schemas/request-history";

export function useRequestHistory(requestId: string | null) {
  const key = requestId === null ? null : endpoints.request.getHistory(requestId);

  const { data, error, isLoading, mutate } = useSWR(key, async (url: string) => {
    const response = await api.get(url);
    return combinedHistorySchema.parse(response.data);
  });

  return { history: data, error, isLoading, mutate };
}
