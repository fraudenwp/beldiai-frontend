"use client";

import useSWR from "swr";

import { api, endpoints } from "src/lib/axios";
import { requestCategoryListSchema } from "src/schemas/request-category";

export function useRequestCategories() {
  const key = `${endpoints.requestCategory.list}?skip=0&limit=1000`;

  const { data, error, isLoading, mutate } = useSWR(key, async (url: string) => {
    const response = await api.get(url);
    return requestCategoryListSchema.parse(response.data);
  });

  return { requestCategories: data, error, isLoading, mutate };
}