"use client";

import useSWR from "swr";

import { api, endpoints } from "src/lib/axios";
import { requestTypeListSchema } from "src/schemas/request-type";

export function useRequestTypes() {
  const key = `${endpoints.requestType.list}?skip=0&limit=1000`;

  const { data, error, isLoading, mutate } = useSWR(key, async (url: string) => {
    const response = await api.get(url);
    return requestTypeListSchema.parse(response.data);
  });

  return { requestTypes: data, error, isLoading, mutate };
}